/**
 * THE GUARD.
 *
 * This engine finds and triages. A human contributes. That distinction is the
 * whole reason the project is safe to run at all — maintainers spent 2025–26
 * being buried in automated contributions and responded with bans, and
 * `modelcontextprotocol/python-sdk`'s CONTRIBUTING says it outright:
 *
 *   "No drive-by agents. PRs, issues, or comments produced by an autonomous
 *    agent with no human review get closed on sight. If your agent is
 *    auto-filing PRs against our open issues, stop."
 *
 * So "the agent never writes to GitHub" is not a promise in a prompt, which can
 * be forgotten or overridden. It is a choke point every request passes through,
 * and a test that fails loudly if it ever stops holding.
 *
 * Nothing in this codebase may call `fetch` or spawn `gh` except through here.
 */

export class WriteAttemptError extends Error {
  readonly attempted: string;

  constructor(attempted: string, detail: string) {
    super(
      `blocked a write attempt: ${detail}\n` +
        `  attempted: ${attempted}\n` +
        `  ${BRAND_RULE}`,
    );
    this.name = "WriteAttemptError";
    this.attempted = attempted;
  }
}

const BRAND_RULE =
  "this tool only ever reads. It produces a file for a human to act on — it does not open PRs, file issues, comment, react, or request assignment.";

/** The only HTTP methods that can leave this process. */
export const READ_ONLY_METHODS: readonly string[] = ["GET", "HEAD"];

/** Hosts we are willing to talk to at all. */
const ALLOWED_HOSTS: readonly string[] = ["api.github.com", "github.com"];

/**
 * GitHub REST paths that mutate even under GET are impossible, but paths that
 * *look* read-only and aren't do exist — none currently, so the host+method pair
 * is the whole check. Kept as a named function so a future exception has an
 * obvious home.
 */
export function assertReadOnlyRequest(method: string, url: string): void {
  const upper = method.toUpperCase();
  const attempted = `${upper} ${url}`;

  if (!READ_ONLY_METHODS.includes(upper)) {
    throw new WriteAttemptError(attempted, `HTTP ${upper} is not a read`);
  }

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new WriteAttemptError(attempted, "the URL could not be parsed");
  }

  if (parsed.protocol !== "https:") {
    throw new WriteAttemptError(attempted, `refusing non-https protocol ${parsed.protocol}`);
  }
  if (!ALLOWED_HOSTS.includes(parsed.hostname)) {
    throw new WriteAttemptError(attempted, `${parsed.hostname} is not an allowed host`);
  }
}

/** `gh` subcommands this process may run. Everything else is refused. */
const ALLOWED_GH_SUBCOMMANDS: readonly string[] = ["api", "auth"];

/** Second-level words that keep an allowed subcommand read-only. */
const ALLOWED_GH_AUTH_ACTIONS: readonly string[] = ["token", "status"];

/**
 * `gh api` is the trap here, and it is a subtle one.
 *
 * `gh api <path>` is a GET — but `gh api <path> -f key=value` silently becomes a
 * **POST**, because passing fields implies a request body. A single `-f` on a
 * query that reads fine is enough to write. So field flags are only tolerated
 * when the method is pinned to GET explicitly.
 */
export function assertReadOnlyGhArgs(args: readonly string[]): void {
  const attempted = `gh ${args.join(" ")}`;
  const sub = args[0];

  if (sub === undefined || !ALLOWED_GH_SUBCOMMANDS.includes(sub)) {
    throw new WriteAttemptError(attempted, `gh subcommand "${sub ?? "(none)"}" is not on the read-only allowlist`);
  }

  if (sub === "auth") {
    const action = args[1];
    if (action === undefined || !ALLOWED_GH_AUTH_ACTIONS.includes(action)) {
      throw new WriteAttemptError(attempted, `gh auth ${action ?? "(none)"} is not read-only`);
    }
    return;
  }

  // sub === "api"
  let method: string | undefined;
  let sendsFields = false;

  for (let i = 1; i < args.length; i += 1) {
    const arg = args[i]!;

    if (arg === "-X" || arg === "--method") {
      method = args[i + 1];
      i += 1;
      continue;
    }
    if (arg.startsWith("--method=")) {
      method = arg.slice("--method=".length);
      continue;
    }
    // Field flags imply a request body, which flips `gh api` to POST.
    if (arg === "-f" || arg === "-F" || arg === "--field" || arg === "--raw-field") {
      sendsFields = true;
      i += 1;
      continue;
    }
    if (arg.startsWith("--field=") || arg.startsWith("--raw-field=")) {
      sendsFields = true;
      continue;
    }
    // An input body is never a read.
    if (arg === "--input") {
      throw new WriteAttemptError(attempted, "--input sends a request body");
    }
  }

  if (method !== undefined && !READ_ONLY_METHODS.includes(method.toUpperCase())) {
    throw new WriteAttemptError(attempted, `gh api --method ${method} is not a read`);
  }

  if (sendsFields && method === undefined) {
    throw new WriteAttemptError(
      attempted,
      "gh api with -f/--field and no explicit -X GET sends a POST (field flags imply a request body)",
    );
  }
}

/**
 * Counts requests that actually left the process. Exists so tests can assert a
 * code path made no network calls at all — the ccline statusline segment must
 * never touch the network in its render path.
 */
class CallCounter {
  #count = 0;

  record(): void {
    this.#count += 1;
  }

  get count(): number {
    return this.#count;
  }

  reset(): void {
    this.#count = 0;
  }
}

export const networkCalls = new CallCounter();

/**
 * The only way this codebase performs HTTP. Every call is checked, counted, and
 * forced to GET regardless of what the caller passed.
 */
export async function guardedFetch(url: string, init?: RequestInit): Promise<Response> {
  const method = typeof init?.method === "string" ? init.method : "GET";
  assertReadOnlyRequest(method, url);
  networkCalls.record();
  return fetch(url, { ...init, method: method.toUpperCase() });
}
