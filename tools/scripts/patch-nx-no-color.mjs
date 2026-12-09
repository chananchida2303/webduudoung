import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  '..',
);
const nodeModulesRoot = path.join(repoRoot, 'node_modules');
const patchTarget = path.join(
  'nx',
  'dist',
  'src',
  'tasks-runner',
  'task-env.js',
);

const patches = [
  {
    name: 'NO_COLOR precedence',
    original: `    if (process.env.NX_ORIGINAL_FORCE_COLOR === '0') {
        return '0';
    }
    return 'true';`,
    replacement: `    if (process.env.NX_ORIGINAL_FORCE_COLOR === '0') {
        return '0';
    }
    if (process.env.NO_COLOR !== undefined) {
        return undefined;
    }
    return 'true';`,
  },
  {
    name: 'optional FORCE_COLOR child env',
    original: `    const env = {
        FORCE_COLOR: forceColor,
        NX_WORKSPACE_ROOT: workspace_root_1.workspaceRoot,`,
    replacement: `    const env = {
        ...(forceColor === undefined ? {} : { FORCE_COLOR: forceColor }),
        NX_WORKSPACE_ROOT: workspace_root_1.workspaceRoot,`,
  },
];

const candidates = [path.join(nodeModulesRoot, patchTarget)];

let matchedFileCount = 0;
let patchedFileCount = 0;

for (const candidate of candidates) {
  if (!existsSync(candidate)) {
    continue;
  }

  let source = readFileSync(candidate, 'utf8');
  let matchedPatchCount = 0;
  let changed = false;

  for (const patch of patches) {
    if (source.includes(patch.replacement)) {
      matchedPatchCount += 1;
      continue;
    }

    if (!source.includes(patch.original)) {
      console.warn(
        `[patch-nx-no-color] Skipped ${patch.name} for unexpected file shape: ${candidate}`,
      );
      continue;
    }

    source = source.replace(patch.original, patch.replacement);
    matchedPatchCount += 1;
    changed = true;
  }

  if (matchedPatchCount !== patches.length) {
    continue;
  }

  matchedFileCount += 1;

  if (changed) {
    writeFileSync(candidate, source);
    patchedFileCount += 1;
    console.log(`[patch-nx-no-color] Patched ${candidate}`);
  }
}

if (matchedFileCount === 0) {
  console.warn(
    '[patch-nx-no-color] No compatible Nx task environment bundle found to patch.',
  );
} else if (patchedFileCount === 0) {
  console.log(
    '[patch-nx-no-color] Compatible Nx task environment bundles are already patched.',
  );
}
