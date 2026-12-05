// news-image-20261205 — make.fun entry program (Node 22, standard library only).
//
// The picture for this bounty is entry.png, shipped beside this file in the
// repository. The program copies it into the output directory unchanged, so
// the grader reads exactly the bytes in the repo. Deterministic: no network,
// no clock, no randomness — two runs write identical bytes.
//
// Local run:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const src = join(repoDir, 'entry.png');
const dst = join(outDir, 'entry.png');

mkdirSync(outDir, { recursive: true });
copyFileSync(src, dst);

// Fail loudly rather than hand the grader a truncated picture.
const want = statSync(src).size;
const got = statSync(dst).size;
if (got !== want) {
  throw new Error(`entry.png copy incomplete: ${got} of ${want} bytes written`);
}

// Warn (without failing) if the picture is past the gate's limits — at most
// 1 MiB and at most 1024 by 1024 pixels — so a local run shows it early.
const head = readFileSync(src).subarray(0, 24);
const isPng = head.length >= 24 && head[0] === 0x89 && head.toString('ascii', 12, 16) === 'IHDR';
if (want > 1048576) console.error(`entry.png is ${want} bytes, over the 1048576-byte gate cap`);
if (isPng) {
  const w = head.readUInt32BE(16);
  const h = head.readUInt32BE(20);
  if (w > 1024 || h > 1024) console.error(`entry.png is ${w}x${h} pixels, over the 1024x1024 gate cap`);
}
