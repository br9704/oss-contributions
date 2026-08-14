/**
 * The zero-auth fallback — **which GitHub has retired.**
 *
 * `ENGINEERPROMPT.md` records that "every repo exposes
 * `https://github.com/{owner}/{repo}/issues.atom` — filter client-side". Tested
 * against the live site on 2026-08-14, that is no longer true: `issues.atom`
 * returns **HTTP 406 Not Acceptable** for every repo tried
 * (`modelcontextprotocol/inspector`, `vercel/ai`, `br9704/ccline`), with any
 * `accept` header or none. Atom itself still works — `releases.atom` and
 * `commits/main.atom` both return 200 — so this is the issues feed specifically
 * being withdrawn, not a transport problem.
 *
 * The practical consequence: **a token is now effectively required.** This module
 * is kept because it costs nothing, is fully tested, and would start working
 * again if the feed returns — but `fetchIssuesAtom` now reports *why* it failed
 * instead of returning an empty list that looks like a repo with no issues. A
 * silent empty fallback is worse than no fallback.
 *
 * Parsing is deliberately regex-based rather than pulling in an XML dependency:
 * the feed's shape is fixed and narrow, and a parser dependency in a tool whose
 * pitch is "reads only" is a cost with no return.
 */
import { guardedFetch } from "../guard.ts";

export interface AtomEntry {
  readonly number: number;
  readonly title: string;
  readonly url: string;
  readonly updatedAt: string;
  readonly author: string | undefined;
}

export function atomUrl(repo: string): string {
  return `https://github.com/${repo}/issues.atom`;
}

const ENTRY_RE = /<entry>([\s\S]*?)<\/entry>/g;

function tag(xml: string, name: string): string | undefined {
  const match = new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`).exec(xml);
  return match?.[1];
}

function attr(xml: string, name: string, attribute: string): string | undefined {
  const match = new RegExp(`<${name}[^>]*\\b${attribute}="([^"]*)"`).exec(xml);
  return match?.[1];
}

function decodeEntities(s: string): string {
  return s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");
}

export function parseAtom(xml: string): AtomEntry[] {
  const entries: AtomEntry[] = [];

  for (const match of xml.matchAll(ENTRY_RE)) {
    const block = match[1];
    if (block === undefined) continue;

    const link = attr(block, "link", "href");
    if (link === undefined) continue;

    // The id and the link both end in /issues/<number>; a PR feed entry ends in
    // /pull/<number>, which is how pull requests are dropped here.
    const numMatch = /\/issues\/(\d+)\s*$/.exec(link);
    if (numMatch?.[1] === undefined) continue;

    const title = tag(block, "title");
    const updated = tag(block, "updated");
    const authorBlock = tag(block, "author");

    entries.push({
      number: Number(numMatch[1]),
      title: title === undefined ? "" : decodeEntities(title.trim()),
      url: link,
      updatedAt: updated?.trim() ?? "",
      author: authorBlock === undefined ? undefined : tag(authorBlock, "name")?.trim(),
    });
  }

  return entries;
}

export interface AtomResult {
  readonly entries: AtomEntry[];
  /** Present when the feed could not be read. Never swallowed. */
  readonly error?: string;
}

export async function fetchIssuesAtom(repo: string): Promise<AtomResult> {
  let response: Response;
  try {
    response = await guardedFetch(atomUrl(repo), {
      headers: { accept: "application/atom+xml", "user-agent": "ossq (read-only)" },
    });
  } catch (err) {
    return { entries: [], error: `atom fetch failed: ${(err as Error).message}` };
  }

  if (response.status === 406) {
    return {
      entries: [],
      error: "issues.atom returns 406 — GitHub has retired the issues feed, so there is no tokenless fallback",
    };
  }
  if (!response.ok) {
    return { entries: [], error: `issues.atom returned HTTP ${response.status}` };
  }

  return { entries: parseAtom(await response.text()) };
}
