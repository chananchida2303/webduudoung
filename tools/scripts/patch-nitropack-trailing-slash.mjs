import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  '..',
);
const nodeModulesRoot = path.join(repoRoot, 'node_modules');
const bunStoreRoot = path.join(nodeModulesRoot, '.bun');
const patchTarget = path.join(
  'node_modules',
  'nitropack',
  'dist',
  'rollup',
  'index.mjs',
);

const originalSnippet = `const guessedSubpath = await lookupNodeModuleSubpath(id).catch(() => null);
          const resolvedGuess = guessedSubpath && tryResolve(join(pkgName, guessedSubpath), importer);
          if (resolvedGuess === id) {
            trackedExternals.add(resolvedGuess);
            return {
              id: join(pkgName, guessedSubpath),
              external: true
            };
          }`;

const patchedSnippet = `const guessedSubpath = await lookupNodeModuleSubpath(id).catch(() => null);
          const normalizedGuessedSubpath = guessedSubpath === "." || guessedSubpath === "./" ? "" : guessedSubpath;
          const guessedPackageId = normalizedGuessedSubpath ? join(pkgName, normalizedGuessedSubpath) : pkgName;
          const resolvedGuess = guessedSubpath !== null && tryResolve(guessedPackageId, importer);
          if (resolvedGuess === id) {
            trackedExternals.add(resolvedGuess);
            return {
              id: guessedPackageId,
              external: true
            };
          }`;

const candidates = new Set();

if (existsSync(bunStoreRoot)) {
  for (const entry of readdirSync(bunStoreRoot, { withFileTypes: true })) {
    if (!entry.isDirectory() || !entry.name.startsWith('nitropack@')) {
      continue;
    }

    candidates.add(path.join(bunStoreRoot, entry.name, patchTarget));
  }
}

candidates.add(
  path.join(nodeModulesRoot, 'nitropack', 'dist', 'rollup', 'index.mjs'),
);

let patchedCount = 0;
let alreadyPatchedCount = 0;

for (const candidate of candidates) {
  if (!existsSync(candidate)) {
    continue;
  }

  const source = readFileSync(candidate, 'utf8');

  if (source.includes(patchedSnippet)) {
    alreadyPatchedCount += 1;
    continue;
  }

  if (!source.includes(originalSnippet)) {
    console.warn(
      `[patch-nitropack-trailing-slash] Skipped unexpected file shape: ${candidate}`,
    );
    continue;
  }

  writeFileSync(candidate, source.replace(originalSnippet, patchedSnippet));
  patchedCount += 1;
  console.log(`[patch-nitropack-trailing-slash] Patched ${candidate}`);
}

if (patchedCount === 0 && alreadyPatchedCount === 0) {
  console.warn(
    '[patch-nitropack-trailing-slash] No Nitropack rollup bundle found to patch.',
  );
}
