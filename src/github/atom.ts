/**
 * The zero-auth fallback.
 *
 * Every public repo exposes `https://github.com/{owner}/{repo}/issues.atom`, and
 * it needs no token and spends no REST budget. It carries less than the API does
 * — no labels, no assignee, no comment count — so it is a degraded path, not an
 * equal one. It exists so a scan still returns something useful on a machine
 * with no `gh` login, and so the engine is never hard-blocked by a rate limit.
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

export async function fetchIssuesAtom(repo: string): Promise<AtomEntry[]> {
  const response = await guardedFetch(atomUrl(repo), {
    headers: { accept: "application/atom+xml", "user-agent": "ossq (read-only)" },
  });
  if (!response.ok) return [];
  return parseAtom(await response.text());
}
