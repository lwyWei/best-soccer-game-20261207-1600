// main.ts — the entrypoint of the Pocket Cup soccer entry.
//
// It hands the game in: it copies game/ and screenshots/ from this
// repository into the output directory and writes dossier.json there,
// built with buildDossier from vendor/makefun-game.ts. It runs on
// Node 22 with the standard library only, writes the same bytes on
// every run, and makes no network request.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTreeInto(srcDir: string, destDir: string): void {
  // Copy every entry of srcDir into destDir, in sorted order, so two
  // runs of this program produce identical output bytes.
  const names = readdirSync(srcDir).sort();
  for (const name of names) {
    const src = join(srcDir, name);
    const dest = join(destDir, name);
    const st = statSync(src);
    if (st.isDirectory()) {
      mkdirSync(dest, { recursive: true });
      copyTreeInto(src, dest);
    } else if (st.isFile()) {
      cpSync(src, dest);
    }
  }
}

function countScreenshots(shotsDir: string): number {
  // The gate needs 3 or 4 screenshots; refuse early with a clear error
  // instead of handing in an entry the scorer would reject.
  const names = readdirSync(shotsDir).filter((n) => !n.startsWith('.'));
  for (const name of names) {
    if (!/^[A-Za-z0-9._-]{1,128}$/.test(name)) {
      throw new Error(`screenshots/${name}: bad screenshot file name`);
    }
  }
  return names.length;
}

function main(): void {
  const gameDir = join(REPO_ROOT, 'game');
  const shotsDir = join(REPO_ROOT, 'screenshots');
  if (!existsSync(gameDir)) throw new Error('game/ is missing from the repository');
  if (!existsSync(shotsDir)) throw new Error('screenshots/ is missing from the repository');
  const shotCount = countScreenshots(shotsDir);
  if (shotCount < 3 || shotCount > 4) {
    throw new Error(`screenshots/ holds ${shotCount} images, the gate needs 3 or 4`);
  }

  mkdirSync(OUTPUT_DIR, { recursive: true });
  // Start clean so a stale file from an earlier run can never leak in.
  for (const name of readdirSync(OUTPUT_DIR)) {
    rmSync(join(OUTPUT_DIR, name), { recursive: true, force: true });
  }

  const outGame = join(OUTPUT_DIR, 'game');
  const outShots = join(OUTPUT_DIR, 'screenshots');
  mkdirSync(outGame, { recursive: true });
  mkdirSync(outShots, { recursive: true });
  copyTreeInto(gameDir, outGame);
  copyTreeInto(shotsDir, outShots);

  const dossier = buildDossier(OUTPUT_DIR, DOSSIER_CAPS);
  writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossier, { mode: 0o644 });
  console.log(`Pocket Cup handed in: ${OUTPUT_DIR} (dossier ${dossier.length} bytes)`);
}

main();
