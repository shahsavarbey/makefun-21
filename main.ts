/**
 * This is SUNSPILL LAKES, an original bright saturated fishing game
 * (72 species across 8 rainbow lakes, 4 seasons and 5 day phases, weather,
 * a casting-power throw, a bite-timing hook and a tension-meter fight for every fish;
 * catches are counted in a day log with species, weight and coin value, sold at
 * a lakeside shop that upgrades 6 rods, 8 baits and 5 boats, with 12 quests and
 * a collection book, drawn in a 1280x720 frame); the game itself is the static files
 * under game/ (game/index.html and its ES modules, loaded offline by a desktop browser);
 * this program copies game/ and screenshots/ from beside itself into the output directory
 * and writes dossier.json there, the summary the judge reads, built with the vendored
 * make.fun library; locally you serve it with `node serve.ts` and open http://localhost:8080;
 * outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output, with the
 * example lines: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts.
 * Run loop: choose a lake, hold-and-release cast, hook on the bite, win the tension fight, count the catch in the day log, sell it and upgrade rod, bait and boat, then fish the next day through seasons and day phases.
 * Controls: mouse clicks plus Space to cast, hook and reel, B for shop, L for log, arrow keys to change lake; progress auto-saves in the browser.
 */

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import {
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps
} from './vendor/makefun-game.ts';

function copyDirectory(src: string, dest: string): void {
  if (!existsSync(src)) return;
  mkdirSync(dest, { recursive: true });
  cpSync(src, dest, { recursive: true });
}

function recheckRefusals(outDir: string, caps: DossierCaps): string[] {
  const refusals: string[] = [];
  
  // Check text_max_bytes for dossier.json if it exists
  const dossierPath = join(outDir, 'dossier.json');
  if (existsSync(dossierPath)) {
    const stats = lstatSync(dossierPath);
    if (stats.size > caps.text_max_bytes) {
      refusals.push(`dossier.json exceeds text_max_bytes (${stats.size} > ${caps.text_max_bytes})`);
    }
  }

  // Check screenshots
  const screenshotsDir = join(outDir, 'screenshots');
  if (existsSync(screenshotsDir)) {
    const files = readdirSync(screenshotsDir);
    if (files.length > caps.screenshots.max) {
      refusals.push(`screenshots count exceeds max (${files.length} > ${caps.screenshots.max})`);
    }
    for (const f of files) {
      const fPath = join(screenshotsDir, f);
      const stats = lstatSync(fPath);
      if (stats.size > caps.screenshots.max_bytes) {
        refusals.push(`screenshot ${f} exceeds max_bytes (${stats.size} > ${caps.screenshots.max_bytes})`);
      }
    }
  }

  // Check game files
  const gameDir = join(outDir, 'game');
  if (existsSync(gameDir)) {
    let totalFiles = 0;
    let totalBytes = 0;

    function walk(dir: string) {
      const entries = readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = join(dir, entry.name);
        const relPath = fullPath.substring(outDir.length + 1);
        
        if (Buffer.byteLength(relPath, 'utf8') > caps.game_path_max_bytes) {
          refusals.push(`game path ${relPath} exceeds game_path_max_bytes (${Buffer.byteLength(relPath, 'utf8')} > ${caps.game_path_max_bytes})`);
        }

        if (entry.isDirectory()) {
          totalFiles++;
          walk(fullPath);
        } else if (entry.isFile()) {
          totalFiles++;
          const stats = lstatSync(fullPath);
          totalBytes += stats.size;
        }
      }
    }

    walk(gameDir);

    if (totalFiles > caps.game_max_files) {
      refusals.push(`game total files exceed game_max_files (${totalFiles} > ${caps.game_max_files})`);
    }
    if (totalBytes > caps.game_max_bytes) {
      refusals.push(`game total bytes exceed game_max_bytes (${totalBytes} > ${caps.game_max_bytes})`);
    }
  }

  return refusals;
}

function main() {
  const baseDir = fileURLToPath(new URL('.', import.meta.url));
  const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

  mkdirSync(out, { recursive: true });

  const gameSrc = join(baseDir, 'game');
  const gameDest = join(out, 'game');
  copyDirectory(gameSrc, gameDest);

  const screenshotsSrc = join(baseDir, 'screenshots');
  const screenshotsDest = join(out, 'screenshots');
  copyDirectory(screenshotsSrc, screenshotsDest);

  /**
   * Only text_max_bytes shapes the bytes while the others refuse an entry the scorer would refuse
   * (more than 4 screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB of game files in all,
   * or a path under game/ over 1000 bytes).
   */
  const caps: DossierCaps = {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000
  };

  try {
    const dossierContent = buildDossier(out, caps);
    writeFileSync(join(out, 'dossier.json'), dossierContent, 'utf8');
  } catch (err) {
    if (err instanceof DossierError) {
      console.error('Dossier generation refused:');
      console.error(err.message);
      const allRefusals = recheckRefusals(out, caps);
      for (const ref of allRefusals) {
        console.error(`- ${ref}`);
      }
      process.exit(1);
    }
    throw err;
  }
}

main();
