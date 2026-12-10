// When the Mountain Calls — hand-in packer written for this entry.
// The sandbox runs this file once with no network: it stages the static
// game plus its four screenshots into the output folder, then asks the
// vendored dossier library to describe exactly what was staged, so the
// gate can rebuild the same dossier byte for byte and compare.

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const entryDir = dirname(fileURLToPath(import.meta.url));
const stagedFolders = ['game', 'screenshots'] as const;

// Caps sealed by this bounty's gate (see RULES.txt, dossier section).
const gateCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
};

function outputRoot(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  return fromEnv && fromEnv.length > 0 ? fromEnv : '/output';
}

function stageFolder(name: string, destination: string): number {
  const source = join(entryDir, name);
  if (!existsSync(source)) {
    throw new Error(`mountain hand-in: missing ${name}/ beside main.ts`);
  }
  cpSync(source, join(destination, name), { recursive: true });
  return readdirSync(join(destination, name)).length;
}

function packMountainEntry(): void {
  const destination = outputRoot();
  mkdirSync(destination, { recursive: true });
  const [gameEntries, shotEntries] = stagedFolders.map((folder) =>
    stageFolder(folder, destination),
  );
  if (shotEntries < 3 || shotEntries > 4) {
    throw new Error(`mountain hand-in: expected 3-4 screenshots, staged ${shotEntries}`);
  }
  const dossierBytes = buildDossier(destination, gateCaps);
  writeFileSync(join(destination, 'dossier.json'), dossierBytes);
  console.log(
    `mountain hand-in staged: game entries=${gameEntries} screenshots=${shotEntries} dossier=${dossierBytes.length}B`,
  );
}

packMountainEntry();
