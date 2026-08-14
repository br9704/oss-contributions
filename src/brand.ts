/**
 * THE name constant. Every user-facing string routes through here so a rename is
 * a one-line change (inherited from ccline / mcpaudit).
 */
export const BRAND = {
  /** binary + package name */
  name: "ossq",
  /** one line, used in --help and the queue header */
  tagline: "finds and triages OSS contribution candidates — it never writes to GitHub",
  /** the durable output artifact */
  queueFile: "CANDIDATES.md",
  /** generated policy documentation */
  playbookFile: "PLAYBOOK.md",
  /** the watchlist config */
  watchlistFile: "watchlist.json",
} as const;

export const OWNER = {
  handle: "br9704",
  name: "Bruno Jaamaa",
  timezone: "Australia/Melbourne",
} as const;
