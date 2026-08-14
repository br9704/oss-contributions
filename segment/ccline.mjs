#!/usr/bin/env node
/**
 * The ccline statusline entry point.
 *
 * Wire it with:
 *   {"statusLine": {"type": "command", "command": "node /abs/path/segment/ccline.mjs"}}
 *
 * Installing it is Bruno's call, so it lives in Sprint 10. Everything here is
 * deliberately thin — all the logic is in `queue-segment.ts`, which is tested
 * without ccline present. ccline's own rules are respected: returning null is
 * normal, throwing is survivable, and expensive work would be async (there is
 * none — this reads one small local file and never touches the network).
 */
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createRegistry } from "ccline-cli/segments";
import { loadConfig } from "ccline-cli/config";
import { parsePayload, toCtx } from "ccline-cli/payload";
import { renderLine } from "ccline-cli/render";
import { renderQueueSegment } from "./queue-segment.ts";

const here = dirname(fileURLToPath(import.meta.url));
const queuePath = resolve(here, "..", "runs", "queue.json");

const registry = createRegistry([
  {
    name: "oss",
    summary: "Open OSS contribution candidates waiting in the queue",
    render: (ctx) => renderQueueSegment(queuePath, ctx.now ?? Date.now()),
  },
]);

let raw = "";
for await (const chunk of process.stdin) raw += chunk;

const payload = parsePayload(raw);
const base = loadConfig({ cwd: payload.cwd ?? process.cwd(), env: process.env });
const config = { ...base, segments: [...(base.segments ?? []), "oss"] };
const ctx = toCtx(payload, { config, env: process.env, now: Date.now() });

const line = await renderLine(ctx, registry);
if (line !== "") console.log(line);
