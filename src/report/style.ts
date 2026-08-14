/**
 * Terminal style primitives — inherited from gitpulse/MOTION.md, not designed here.
 *
 * The language: monochrome, with green reserved for positive/live values only ·
 * `>` prefix for machine speech · box-drawing structure · `[████████░░░] 72%` meters ·
 * counters, not vibes.
 *
 * The rule that matters: all colour and all staging are OFF when the output is not a
 * TTY, or when NO_COLOR / CI is set. A script consuming ossq gets plain, instant output.
 */

export interface StyleEnv {
  isTTY: boolean;
  NO_COLOR?: string | undefined;
  CI?: string | undefined;
}

export function colorEnabled(env: StyleEnv): boolean {
  if (env.NO_COLOR !== undefined && env.NO_COLOR !== "") return false;
  if (env.CI !== undefined && env.CI !== "") return false;
  return env.isTTY;
}

export function defaultEnv(): StyleEnv {
  return {
    isTTY: Boolean(process.stdout.isTTY),
    NO_COLOR: process.env["NO_COLOR"],
    CI: process.env["CI"],
  };
}

const CODES = {
  reset: "[0m",
  dim: "[2m",
  bold: "[1m",
  green: "[32m",
} as const;

export class Style {
  readonly color: boolean;

  constructor(env: StyleEnv = defaultEnv()) {
    this.color = colorEnabled(env);
  }

  private wrap(code: string, s: string): string {
    return this.color ? `${code}${s}${CODES.reset}` : s;
  }

  /** Green is reserved for positive / live values. Never decorative. */
  green(s: string): string {
    return this.wrap(CODES.green, s);
  }

  dim(s: string): string {
    return this.wrap(CODES.dim, s);
  }

  bold(s: string): string {
    return this.wrap(CODES.bold, s);
  }

  /** Machine speech. Everything the tool says about itself gets this prefix. */
  say(s: string): string {
    return `${this.dim(">")} ${s}`;
  }
}

/** `[████████░░░] 72%` — width is the bar's inner width, not the total. */
export function meter(fraction: number, width = 12): string {
  const clamped = Number.isFinite(fraction) ? Math.min(1, Math.max(0, fraction)) : 0;
  const filled = Math.round(clamped * width);
  return `[${"█".repeat(filled)}${"░".repeat(width - filled)}]`;
}

export const RULE = "─";

/** A full-width horizontal rule, capped so it never wraps a narrow terminal. */
export function rule(width = 74): string {
  return RULE.repeat(Math.max(8, width));
}
