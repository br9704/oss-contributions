/**
 * The project's spine. If this file goes red, nothing else in the repo matters:
 * the engine would have become the thing the whole design exists to prevent.
 */
import { describe, expect, it } from "vitest";
import {
  assertReadOnlyGhArgs,
  assertReadOnlyRequest,
  guardedFetch,
  networkCalls,
  WriteAttemptError,
} from "../src/guard.ts";

const ISSUES = "https://api.github.com/repos/modelcontextprotocol/inspector/issues";

describe("HTTP methods", () => {
  it("allows GET and HEAD", () => {
    expect(() => assertReadOnlyRequest("GET", ISSUES)).not.toThrow();
    expect(() => assertReadOnlyRequest("HEAD", ISSUES)).not.toThrow();
    expect(() => assertReadOnlyRequest("get", ISSUES)).not.toThrow();
  });

  it.each(["POST", "PATCH", "PUT", "DELETE", "post", "patch"])("refuses %s", (method) => {
    expect(() => assertReadOnlyRequest(method, ISSUES)).toThrow(WriteAttemptError);
  });

  it("refuses a non-GitHub host even for a GET", () => {
    expect(() => assertReadOnlyRequest("GET", "https://example.com/whatever")).toThrow(WriteAttemptError);
  });

  it("refuses plaintext http", () => {
    expect(() => assertReadOnlyRequest("GET", "http://api.github.com/repos/a/b")).toThrow(WriteAttemptError);
  });

  it("refuses an unparseable URL", () => {
    expect(() => assertReadOnlyRequest("GET", "not a url")).toThrow(WriteAttemptError);
  });
});

describe("guardedFetch", () => {
  it("refuses a write before any socket is opened", async () => {
    const before = networkCalls.count;
    await expect(guardedFetch(ISSUES, { method: "POST" })).rejects.toThrow(WriteAttemptError);
    // The call must be rejected *before* it is counted — i.e. nothing left the process.
    expect(networkCalls.count).toBe(before);
  });
});

describe("the gh allowlist", () => {
  it("allows a plain read", () => {
    expect(() => assertReadOnlyGhArgs(["api", "repos/vercel/ai/issues"])).not.toThrow();
    expect(() => assertReadOnlyGhArgs(["api", "rate_limit"])).not.toThrow();
    expect(() => assertReadOnlyGhArgs(["auth", "token"])).not.toThrow();
    expect(() => assertReadOnlyGhArgs(["auth", "status"])).not.toThrow();
  });

  it.each([
    ["pr", "create"],
    ["issue", "comment"],
    ["issue", "create"],
    ["repo", "fork"],
  ])("refuses gh %s %s", (sub, action) => {
    expect(() => assertReadOnlyGhArgs([sub, action])).toThrow(WriteAttemptError);
  });

  it("refuses a write method on gh api", () => {
    expect(() => assertReadOnlyGhArgs(["api", "-X", "POST", "repos/a/b/issues"])).toThrow(WriteAttemptError);
    expect(() => assertReadOnlyGhArgs(["api", "--method", "PATCH", "repos/a/b"])).toThrow(WriteAttemptError);
    expect(() => assertReadOnlyGhArgs(["api", "--method=DELETE", "repos/a/b"])).toThrow(WriteAttemptError);
  });

  it("refuses gh auth login", () => {
    expect(() => assertReadOnlyGhArgs(["auth", "login"])).toThrow(WriteAttemptError);
  });

  it("refuses a request body", () => {
    expect(() => assertReadOnlyGhArgs(["api", "repos/a/b/issues", "--input", "body.json"])).toThrow(
      WriteAttemptError,
    );
  });

  // The subtle one: `gh api path -f k=v` is a POST, because field flags imply a
  // request body. A query that reads like a search is a write without -X GET.
  it("refuses field flags when the method is not pinned to GET", () => {
    expect(() => assertReadOnlyGhArgs(["api", "search/issues", "-f", "q=is:open"])).toThrow(WriteAttemptError);
    expect(() => assertReadOnlyGhArgs(["api", "search/issues", "--field", "q=is:open"])).toThrow(
      WriteAttemptError,
    );
    expect(() => assertReadOnlyGhArgs(["api", "search/issues", "--field=q=is:open"])).toThrow(
      WriteAttemptError,
    );
  });

  it("allows field flags once the method is pinned to GET", () => {
    expect(() => assertReadOnlyGhArgs(["api", "-X", "GET", "search/issues", "-f", "q=is:open"])).not.toThrow();
  });

  it("refuses an empty invocation", () => {
    expect(() => assertReadOnlyGhArgs([])).toThrow(WriteAttemptError);
  });
});

describe("the error itself", () => {
  it("says what was attempted and why the tool refuses", () => {
    try {
      assertReadOnlyRequest("POST", ISSUES);
      expect.unreachable("should have thrown");
    } catch (err) {
      expect(err).toBeInstanceOf(WriteAttemptError);
      const e = err as WriteAttemptError;
      expect(e.attempted).toContain("POST");
      expect(e.message).toContain("only ever reads");
    }
  });
});
