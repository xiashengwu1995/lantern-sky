// Lantern Sky — the hand-in program (Node 22, standard library only).
// It copies the game and its screenshots from beside this file into the
// output directory and writes /output/dossier.json with the vendored
// make.fun library, the summary the judge reads.
//
// Run it locally the way the grader runs it:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The game, then the screenshots, then the dossier built from both.
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The judge reads the game through its screenshots: refuse to hand in an
// entry with none, instead of letting the dossier builder say so later.
const shots = readdirSync(join(out, 'screenshots')).filter((name) => !name.startsWith('.'));
if (shots.length === 0) {
  console.error('main.ts: screenshots/ holds no image (take 3 or 4 first, see shots.json)');
  process.exit(1);
}

// The same caps the gate enforces, so a local run refuses what the
// grader would refuse instead of handing in a broken entry.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`Lantern Sky handed in: game/ + screenshots/ + dossier.json in ${out}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
