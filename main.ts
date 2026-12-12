// Tideledger — make.fun entry packager.
// Copies the static game and its screenshots to the output directory, then
// writes dossier.json describing exactly what was copied.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const scriptDir = dirname(fileURLToPath(import.meta.url));

const outRaw = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
if (!outRaw) throw new Error('MAKEFUN_OUTPUT_DIR is set but empty; unset it or give a directory.');
const out = resolve(outRaw);
if (out === '/' || out === resolve(scriptDir)) {
  throw new Error(`Refusing to clear output directory ${out}: it is the filesystem root or the script directory.`);
}
const gameDir = join(scriptDir, 'game');
const screenshotsDir = join(scriptDir, 'screenshots');
if (!existsSync(join(gameDir, 'index.html'))) {
  throw new Error(`Missing game entrypoint: ${join(gameDir, 'index.html')}`);
}
if (!existsSync(screenshotsDir) || readdirSync(screenshotsDir).length === 0) {
  throw new Error(`Missing screenshots directory or it is empty: ${screenshotsDir}`);
}
mkdirSync(out, { recursive: true });
// Clear only the contents; never delete the output directory itself (the
// grader mounts it, so removing it would throw).
for (const entry of readdirSync(out)) {
  rmSync(join(out, entry), { recursive: true, force: true });
}
cpSync(gameDir, join(out, 'game'), { recursive: true });
cpSync(screenshotsDir, join(out, 'screenshots'), { recursive: true });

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
