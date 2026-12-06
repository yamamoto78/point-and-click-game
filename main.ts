// main.ts — hands in "The Lighthouse Keeper's Last Night", a point and click game
// for the make.fun bounty best-point-and-click-game-20261206-2000.
//
// It copies game/ and screenshots/ from this repository to the output directory
// (/output, or $MAKEFUN_OUTPUT_DIR outside the grader) and writes
// /output/dossier.json with buildDossier from vendor/makefun-game.ts.
//
// Node 22 standard library only. It writes identical bytes on repeated runs:
// files are copied in sorted path order and nothing carries a timestamp.
//
// Revision (second pass): the moon was repositioned clear of the lamp-room roof
// in scene.js, and using the flint on a dry lamp now answers with the story's
// own hint ("oil first, then the spark") instead of the generic refusal line.

import { buildDossier } from './vendor/makefun-game.ts';
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function handIn(): void {
  rmSync(outputDir, { recursive: true, force: true });
  mkdirSync(outputDir, { recursive: true });

  const gameSource = join(repoRoot, 'game');
  const shotsSource = join(repoRoot, 'screenshots');
  if (!existsSync(gameSource)) throw new Error('game/: no such directory');
  if (!existsSync(shotsSource)) throw new Error('screenshots/: no such directory');

  cpSync(gameSource, join(outputDir, 'game'), { recursive: true });
  cpSync(shotsSource, join(outputDir, 'screenshots'), { recursive: true });

  const dossier = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
}

handIn();
