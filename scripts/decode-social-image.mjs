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
  ['assets/begging.mp4.b64', 'public/begging.mp4'],
  ['assets/begging-poster.jpg.b64', 'public/begging-poster.jpg'],
  ['assets/siteat.mp4.b64', 'public/siteat.mp4'],
  ['assets/siteat-poster.jpg.b64', 'public/siteat-poster.jpg'],
  ['assets/sandbath.mp4.b64', 'public/sandbath.mp4'],
  ['assets/sandbath-poster.jpg.b64', 'public/sandbath-poster.jpg'],
  ['assets/item-stash.mp4.b64', 'public/item-stash.mp4'],
  ['assets/item-stash-poster.jpg.b64', 'public/item-stash-poster.jpg'],
  ['assets/pilferstash.mp4.b64', 'public/pilferstash.mp4'],
  ['assets/pilferstash-poster.jpg.b64', 'public/pilferstash-poster.jpg'],
  ['assets/groom-pair.mp4.b64', 'public/groom-pair.mp4'],
  ['assets/groom-pair-poster.jpg.b64', 'public/groom-pair-poster.jpg'],
]) {
  const base64 = readFileSync(join(root, src), 'utf8');
  writeFileSync(join(root, dest), Buffer.from(base64, 'base64'));
}
