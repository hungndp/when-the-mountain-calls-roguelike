// Hand-in packer for the mountain pass: stage the playable tree plus its
// four renders, then let the house library seal them into dossier.json.
import { cpSync as mirrorTree, mkdirSync as ensureDir, writeFileSync as spillBytes } from 'node:fs';
import { dirname as parentOf, join as stitchPath, resolve as absolutize } from 'node:path';
import { fileURLToPath as pathOfThisFile } from 'node:url';
import { buildDossier as sealDossier } from './vendor/makefun-game.ts';

const packerHome = parentOf(pathOfThisFile(import.meta.url));
const requestedZone = process.env.MAKEFUN_OUTPUT_DIR?.trim();
const dropZone = absolutize(requestedZone ? requestedZone : '/output');

// Gate ceilings for this bounty, spelled out so a cap breach fails here
// with the library's own message instead of silently at grading time.
const gateCeilings = {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function stageFolder(folderName: string): void {
  const fromHere = stitchPath(packerHome, folderName);
  const toThere = stitchPath(dropZone, folderName);
  mirrorTree(fromHere, toThere, { recursive: true, dereference: false });
}

ensureDir(dropZone, { recursive: true });
for (const payload of ['game', 'screenshots']) stageFolder(payload);

const sealedBytes = sealDossier(packerHome, gateCeilings);
const dossierCeiling = 1536 * 1024; // 1.5 MiB, the platform's dossier cap
if (sealedBytes.length > dossierCeiling) {
  throw new Error(`dossier weighs ${sealedBytes.length} B, past the ${dossierCeiling} B ceiling`);
}
spillBytes(stitchPath(dropZone, 'dossier.json'), sealedBytes);
console.log(`mountain hand-in staged: dossier.json ${sealedBytes.length} bytes -> ${dropZone}`);
