// Binary images are kept as base64 text (assets/*.b64) because
// the tooling used to update this repository can only push text files.
// This script restores the real files into public/ before each build.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
for (const [src, dest] of [
  ['assets/social-2026.jpg.b64', 'public/social-2026.jpg'],
  ['assets/apple-touch-icon.png.b64', 'public/apple-touch-icon.png'],
]) {
  const base64 = readFileSync(join(root, src), 'utf8');
  writeFileSync(join(root, dest), Buffer.from(base64, 'base64'));
}
