import { describe, expect, it } from "vitest";
import { colorEnabled, meter, Style } from "../src/report/style.ts";

describe("colour gating (the inherited non-TTY rule)", () => {
  it("is on for an interactive terminal", () => {
    expect(colorEnabled({ isTTY: true })).toBe(true);
  });

  it("is off when piped", () => {
    expect(colorEnabled({ isTTY: false })).toBe(false);
  });

  it("is off under NO_COLOR even on a TTY", () => {
    expect(colorEnabled({ isTTY: true, NO_COLOR: "1" })).toBe(false);
  });

  it("is off under CI even on a TTY", () => {
    expect(colorEnabled({ isTTY: true, CI: "true" })).toBe(false);
  });

  it("emits zero ANSI when gated off", () => {
    const style = new Style({ isTTY: false });
    const out = `${style.green("live")}${style.dim("x")}${style.bold("y")}${style.say("hello")}`;
    // eslint-disable-next-line no-control-regex
    expect(out).not.toMatch(/\[/);
  });
});

describe("meter", () => {
  it("renders empty and full", () => {
    expect(meter(0, 4)).toBe("[░░░░]");
    expect(meter(1, 4)).toBe("[████]");
  });

  it("clamps out-of-range and non-finite input", () => {
    expect(meter(-3, 4)).toBe("[░░░░]");
    expect(meter(9, 4)).toBe("[████]");
    expect(meter(Number.NaN, 4)).toBe("[░░░░]");
  });

  it("keeps a constant width so columns never shift", () => {
    for (const f of [0, 0.13, 0.5, 0.87, 1]) {
      expect(meter(f, 10)).toHaveLength(12);
    }
  });
});
