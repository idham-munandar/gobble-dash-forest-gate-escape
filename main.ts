/**
 * Gobble Dash — Forest Gate Escape: hand-in program for make.fun.
 *
 * What this program does, in order:
 *   1. Locates the repository root (the folder this file lives in) and the
 *      output directory (MAKEFUN_OUTPUT_DIR when set, otherwise /output).
 *   2. Runs a pre-flight inspection of game/ and screenshots/ so a broken
 *      entry fails loudly here instead of silently at the gate: the game
 *      must have an index.html, stay within the file-count and byte caps,
 *      and carry 3 or 4 screenshots that each fit the size cap.
 *   3. Copies game/ and screenshots/ into the output directory with a
 *      hand-rolled recursive copy (no shelling out, standard library only).
 *   4. Writes dossier.json with buildDossier from vendor/makefun-game.ts,
 *      using this bounty's caps, and prints a one-line summary of the entry.
 */

import { existsSync, readdirSync, statSync, mkdirSync, copyFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const BOUNTY_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

interface TreeStats {
  entries: number;
  bytes: number;
}

function inspectTree(root: string): TreeStats {
  let entries = 0;
  let bytes = 0;
  const pending: string[] = [root];
  while (pending.length > 0) {
    const dir = pending.pop() as string;
    for (const name of readdirSync(dir)) {
      const full = join(dir, name);
      const info = statSync(full);
      entries += 1;
      if (info.isDirectory()) {
        pending.push(full);
      } else {
        bytes += info.size;
      }
    }
  }
  return { entries, bytes };
}

function copyTree(sourceDir: string, targetDir: string): void {
  mkdirSync(targetDir, { recursive: true });
  for (const name of readdirSync(sourceDir)) {
    const from = join(sourceDir, name);
    const to = join(targetDir, name);
    if (statSync(from).isDirectory()) {
      copyTree(from, to);
    } else {
      copyFileSync(from, to);
    }
  }
}

function preflight(repoRoot: string): { game: TreeStats; shots: number } {
  const gameDir = join(repoRoot, 'game');
  if (!existsSync(join(gameDir, 'index.html'))) {
    throw new Error('preflight: game/index.html is missing — there is no game to hand in');
  }
  const game = inspectTree(gameDir);
  if (game.entries > BOUNTY_CAPS.game_max_files) {
    throw new Error(`preflight: game/ holds ${game.entries} entries, over the ${BOUNTY_CAPS.game_max_files} cap`);
  }
  if (game.bytes > BOUNTY_CAPS.game_max_bytes) {
    throw new Error(`preflight: game/ weighs ${game.bytes} bytes, over the ${BOUNTY_CAPS.game_max_bytes} cap`);
  }
  const shotsDir = join(repoRoot, 'screenshots');
  const shots = existsSync(shotsDir)
    ? readdirSync(shotsDir).filter((name) => !name.startsWith('.'))
    : [];
  if (shots.length < 3 || shots.length > BOUNTY_CAPS.screenshots.max) {
    throw new Error(`preflight: screenshots/ must hold 3 or 4 images, found ${shots.length}`);
  }
  for (const name of shots) {
    const size = statSync(join(shotsDir, name)).size;
    if (size > BOUNTY_CAPS.screenshots.max_bytes) {
      throw new Error(`preflight: screenshots/${name} is ${size} bytes, over the ${BOUNTY_CAPS.screenshots.max_bytes} cap`);
    }
  }
  return { game, shots: shots.length };
}

function main(): void {
  const repoRoot = dirname(fileURLToPath(import.meta.url));
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

  const { game, shots } = preflight(repoRoot);

  mkdirSync(outputDir, { recursive: true });
  copyTree(join(repoRoot, 'game'), join(outputDir, 'game'));
  copyTree(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'));

  const dossier = buildDossier(outputDir, BOUNTY_CAPS);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);

  console.log(
    `gobble-dash: handed in game/ (${game.entries} entries, ${game.bytes} bytes), ` +
    `${shots} screenshots, dossier.json (${dossier.byteLength} bytes) -> ${outputDir}`,
  );
}

main();
