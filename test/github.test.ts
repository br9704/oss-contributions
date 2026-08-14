import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { parseAtom } from "../src/github/atom.ts";
import { DiskCache } from "../src/github/cache.ts";
import { parseNextLink } from "../src/github/client.ts";
import { detectThrottle, Governor, RateLimitExhaustedError } from "../src/github/governor.ts";
import { buildQuery } from "../src/github/search.ts";

const tempDirs: string[] = [];
function tempDir(): string {
  const dir = mkdtempSync(resolve(tmpdir(), "ossq-test-"));
  tempDirs.push(dir);
  return dir;
}
afterAll(() => {
  for (const dir of tempDirs) rmSync(dir, { recursive: true, force: true });
});

/** A governor that records sleeps instead of taking them. */
function testGovernor(overrides: Partial<ConstructorParameters<typeof Governor>[0]> = {}) {
  const slept: number[] = [];
  let clock = 1_000_000;
  const governor = new Governor({
    searchIntervalMs: 10_000,
    coreIntervalMs: 100,
    sleep: async (ms) => {
      slept.push(ms);
      clock += ms;
    },
    now: () => clock,
    ...overrides,
  });
  return { governor, slept, tick: (ms: number) => (clock += ms) };
}

describe("governor spacing", () => {
  it("does not delay the first call in a lane", async () => {
    const { governor, slept } = testGovernor();
    await governor.run("core", async () => ({ value: 1 }));
    expect(slept).toEqual([]);
  });

  it("spaces consecutive search calls by the full interval", async () => {
    const { governor, slept } = testGovernor();
    await governor.run("search", async () => ({ value: 1 }));
    await governor.run("search", async () => ({ value: 2 }));
    expect(slept).toEqual([10_000]);
  });

  it("keeps the lanes separate — a core call is not slowed by a search call", async () => {
    const { governor, slept } = testGovernor();
    await governor.run("search", async () => ({ value: 1 }));
    await governor.run("core", async () => ({ value: 2 }));
    expect(slept).toEqual([]);
  });

  it("counts requests per lane", async () => {
    const { governor } = testGovernor();
    await governor.run("core", async () => ({ value: 1 }));
    await governor.run("core", async () => ({ value: 2 }));
    await governor.run("search", async () => ({ value: 3 }));
    expect(governor.requests).toEqual({ core: 2, search: 1 });
  });
});

describe("governor backoff", () => {
  it("retries a throttled call and eventually succeeds", async () => {
    const { governor, slept } = testGovernor();
    let attempts = 0;
    const value = await governor.run("search", async () => {
      attempts += 1;
      return attempts < 3 ? { value: "x", throttled: {} } : { value: "ok" };
    });
    expect(value).toBe("ok");
    expect(attempts).toBe(3);
    expect(governor.backoffs).toBe(2);
    // Exponential: 2s then 4s (plus the lane spacing between attempts).
    expect(slept).toContain(2_000);
    expect(slept).toContain(4_000);
  });

  it("honours retry-after over its own exponential schedule", async () => {
    const { governor, slept } = testGovernor();
    let first = true;
    await governor.run("search", async () => {
      if (first) {
        first = false;
        return { value: "x", throttled: { retryAfterSeconds: 47 } };
      }
      return { value: "ok" };
    });
    expect(slept).toContain(47_000);
  });

  it("gives up after the retry budget", async () => {
    const { governor } = testGovernor({ maxRetries: 2 });
    await expect(
      governor.run("search", async () => ({ value: "x", throttled: {} })),
    ).rejects.toThrow(RateLimitExhaustedError);
  });

  it("keeps going while there is headroom", async () => {
    const { governor } = testGovernor({ coreReserve: 100 });
    governor.observe(
      "core",
      new Headers({ "x-ratelimit-limit": "5000", "x-ratelimit-remaining": "4900", "x-ratelimit-reset": "1786800000" }),
    );
    await expect(governor.run("core", async () => ({ value: 1 }))).resolves.toBe(1);
  });

  it("refuses to spend the core reserve", async () => {
    // Headroom is left on purpose: an unrelated `gh` command should still work
    // while a scan is running.
    const { governor } = testGovernor({ coreReserve: 100 });
    governor.observe(
      "core",
      new Headers({ "x-ratelimit-limit": "5000", "x-ratelimit-remaining": "50", "x-ratelimit-reset": "1786800000" }),
    );
    await expect(governor.run("core", async () => ({ value: 1 }))).rejects.toThrow(RateLimitExhaustedError);
  });
});

describe("throttle detection", () => {
  const empty = new Headers();

  it("ignores a 200", () => {
    expect(detectThrottle(200, empty, "{}")).toBeUndefined();
  });

  it("ignores a 403 that is really a permissions problem", () => {
    // A 403 with no retry-after, no secondary-limit wording and budget remaining
    // is a scope failure, not a throttle. Retrying it forever would be a bug.
    expect(detectThrottle(403, new Headers({ "x-ratelimit-remaining": "4998" }), "Resource not accessible")).toBeUndefined();
  });

  it("catches the secondary rate limit by its wording", () => {
    expect(detectThrottle(403, empty, "You have exceeded a secondary rate limit.")).toEqual({});
  });

  it("catches an exhausted primary limit", () => {
    expect(detectThrottle(403, new Headers({ "x-ratelimit-remaining": "0" }), "rate limit")).toEqual({});
  });

  it("reads retry-after", () => {
    expect(detectThrottle(429, new Headers({ "retry-after": "60" }), "slow down")).toEqual({ retryAfterSeconds: 60 });
  });
});

describe("link header pagination", () => {
  it("finds rel=next", () => {
    const link =
      '<https://api.github.com/repositories/1/issues?page=2>; rel="next", <https://api.github.com/repositories/1/issues?page=9>; rel="last"';
    expect(parseNextLink(link)).toBe("https://api.github.com/repositories/1/issues?page=2");
  });

  it("returns undefined on the last page", () => {
    expect(parseNextLink('<https://api.github.com/x?page=1>; rel="prev"')).toBeUndefined();
    expect(parseNextLink(null)).toBeUndefined();
  });
});

describe("disk cache", () => {
  it("round-trips an entry", () => {
    const cache = new DiskCache(tempDir());
    cache.set({ url: "https://api.github.com/x", etag: 'W/"abc"', body: '{"a":1}', fetchedAt: 100, status: 200 });
    expect(cache.get("https://api.github.com/x")?.etag).toBe('W/"abc"');
  });

  it("treats a miss as a miss, not an error", () => {
    const cache = new DiskCache(tempDir());
    expect(cache.get("https://api.github.com/nope")).toBeUndefined();
  });

  it("ages entries out", () => {
    const cache = new DiskCache(tempDir());
    const entry = { url: "u", etag: undefined, body: "{}", fetchedAt: 1_000, status: 200 };
    expect(cache.isFresh(entry, 500, 1_200)).toBe(true);
    expect(cache.isFresh(entry, 500, 2_000)).toBe(false);
    expect(cache.isFresh(undefined, 500, 1_200)).toBe(false);
  });
});

describe("atom fallback parsing (the feed GitHub retired — see src/github/atom.ts)", () => {
  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <entry>
    <id>tag:github.com,2008:Issue/1</id>
    <link rel="alternate" type="text/html" href="https://github.com/o/r/issues/412"/>
    <title>Server crashes on &amp; in tool name</title>
    <updated>2026-08-10T04:15:00Z</updated>
    <author><name>someone</name></author>
  </entry>
  <entry>
    <id>tag:github.com,2008:PullRequest/2</id>
    <link rel="alternate" type="text/html" href="https://github.com/o/r/pull/413"/>
    <title>Bump deps</title>
    <updated>2026-08-11T04:15:00Z</updated>
    <author><name>bot</name></author>
  </entry>
</feed>`;

  it("extracts issues", () => {
    const entries = parseAtom(feed);
    expect(entries).toHaveLength(1);
    expect(entries[0]?.number).toBe(412);
    expect(entries[0]?.author).toBe("someone");
    expect(entries[0]?.updatedAt).toBe("2026-08-10T04:15:00Z");
  });

  it("drops pull requests — the feed mixes them in", () => {
    expect(parseAtom(feed).some((e) => e.number === 413)).toBe(false);
  });

  it("decodes entities in titles", () => {
    expect(parseAtom(feed)[0]?.title).toBe("Server crashes on & in tool name");
  });

  it("returns nothing for junk rather than throwing", () => {
    expect(parseAtom("not xml at all")).toEqual([]);
    expect(parseAtom("")).toEqual([]);
  });
});

describe("search query construction", () => {
  it("builds the documented shape", () => {
    expect(
      buildQuery({ repo: "vercel/ai", labels: ["good first issue", "help wanted"], maxComments: 3, unassignedOnly: true }),
    ).toBe('is:issue is:open repo:vercel/ai no:assignee comments:<3 label:"good first issue","help wanted"');
  });

  it("omits absent qualifiers", () => {
    expect(buildQuery({ org: "modelcontextprotocol" })).toBe("is:issue is:open org:modelcontextprotocol");
  });
});
