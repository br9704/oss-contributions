#!/usr/bin/env node
/**
 * The ccline statusline entry point.
 *
 * Wire it with:
 *   {"statusLine": {"type": "command", "command": "node /abs/path/segment/ccline.mjs"}}
 *
 * Everything here is deliberately thin — all the logic is in `queue-segment.ts`,
 * which is tested without ccline present. ccline's own rules are respected:
 * returning null is normal, throwing is survivable, and expensive work would be
 * async (there is none — this reads one small local file and never touches the
 * network).
 *
 * The invariant inherited from ccline, and the reason for the shape below:
 * **this process must never exit non-zero and never write to stderr.** A broken
 * segment must not disturb a Claude Code session. `ccline-cli` is a peer
 * dependency that is simply absent in a fresh clone and in CI, and a static
 * `import` of a missing module is an uncatchable module-resolution failure that
 * exits 1 with a stack trace on stderr — the exact thing the invariant forbids.
 * So every import is dynamic and inside the try, and any failure at all means
 * this says nothing and exits 0. Found by CI on the first public push.
 */
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const queuePath = resolve(here, "..", "runs", "queue.json");

try {
  const [segments, config, payloadMod, render, queue] = await Promise.all([
    import("ccline-cli/segments"),
    import("ccline-cli/config"),
    import("ccline-cli/payload"),
    import("ccline-cli/render"),
    import("./queue-segment.ts"),
  ]);

  const registry = segments.createRegistry([
    {
      name: "oss",
      summary: "Open OSS contribution candidates waiting in the queue",
      render: (ctx) => queue.renderQueueSegment(queuePath, ctx.now ?? Date.now()),
    },
  ]);

  let raw = "";
  for await (const chunk of process.stdin) raw += chunk;

  const payload = payloadMod.parsePayload(raw);
  const base = config.loadConfig({ cwd: payload.cwd ?? process.cwd(), env: process.env });
  const merged = { ...base, segments: [...(base.segments ?? []), "oss"] };
  const ctx = payloadMod.toCtx(payload, { config: merged, env: process.env, now: Date.now() });

  const line = await render.renderLine(ctx, registry);
  if (line !== "") console.log(line);
} catch {
  // A segment with nothing to say says nothing. Never a message, never a stack
  // trace, never a non-zero exit — see the invariant above.
}
