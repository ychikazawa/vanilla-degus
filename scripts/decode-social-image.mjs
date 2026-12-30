// The OG image is kept as base64 text (assets/social-2026.jpg.b64) because
// the tooling used to update this repository can only push text files.
// This script restores the real JPEG into public/ before each build.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const base64 = readFileSync(join(root, 'assets/social-2026.jpg.b64'), 'utf8');
writeFileSync(join(root, 'public/social-2026.jpg'), Buffer.from(base64, 'base64'));
