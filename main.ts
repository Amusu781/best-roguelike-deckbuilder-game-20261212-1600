// Tideledger — make.fun entry packager.
// Copies the static game and its screenshots to the output directory, then
// writes dossier.json describing exactly what was copied.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
if (!out) throw new Error('MAKEFUN_OUTPUT_DIR is set but empty; unset it or give a directory.');
mkdirSync(out, { recursive: true });
cpSync('game', join(out, 'game'), { recursive: true });
cpSync('screenshots', join(out, 'screenshots'), { recursive: true });

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(out, 'dossier.json'), dossier);
// Report the dossier size so a packager run is easy to eyeball in logs.
console.log(`Tideledger packaged to ${out} (dossier.json: ${dossier.length} bytes)`);
