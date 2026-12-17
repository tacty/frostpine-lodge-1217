// Frostpine Lodge entrypoint (Node 22, standard library only).
// Copies the static game/ folder and the screenshots/ folder next to this
// file into the output directory, then writes dossier.json — the summary
// the AI judge reads — using the vendored make.fun library, unchanged.
// Run locally with:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyEntryTree(): void {
  mkdirSync(outDir, { recursive: true });
  cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });
  mkdirSync(join(outDir, 'screenshots'), { recursive: true });
  const shots = join(here, 'screenshots');
  if (existsSync(shots)) cpSync(shots, join(outDir, 'screenshots'), { recursive: true });
}

// The scorer's caps: dossier text budget, at most 4 screenshots of at most
// 256 KiB each, and generous bounds on the game tree itself.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

copyEntryTree();
if (!existsSync(join(outDir, 'game', 'index.html'))) {
  console.error('Frostpine Lodge: game/index.html missing after copy — the entry cannot be played.');
  process.exit(1);
}
try {
  const dossier = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(`Frostpine Lodge: dossier.json written (${dossier.length} bytes) to ${outDir}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`Frostpine Lodge: dossier refused — ${err.message}`);
    console.error('Check screenshots/ (3-4 images, each <= 256 KiB) and game/index.html, then re-run.');
  }
  throw err;
}
