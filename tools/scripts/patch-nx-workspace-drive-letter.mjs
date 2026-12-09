import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  '..',
);
const target = path.join(
  repoRoot,
  'node_modules/nx/dist/src/daemon/message-types/daemon-message.js',
);

if (!existsSync(target)) {
  console.warn(
    '[patch-nx-workspace-drive-letter] Nx daemon message file not found.',
  );
  process.exit(0);
}

const original = '    return msg.workspaceRoot !== receiverWorkspaceRoot;';
const replacement = `    if (process.platform === 'win32') {
        const normalizeDriveLetter = (root) => root.replace(/^[a-z]:/i, (drive) => drive.toUpperCase());
        return normalizeDriveLetter(msg.workspaceRoot) !== normalizeDriveLetter(receiverWorkspaceRoot);
    }
${original}`;
const normalizedOriginal =
  '        ? node_path_1.win32.normalize(workspaceRoot).toLowerCase()';
const normalizedReplacement =
  '        ? node_path_1.win32.normalize(workspaceRoot).replace(/^[a-z]:/i, (drive) => drive.toUpperCase())';
const source = readFileSync(target, 'utf8');

if (source.includes(replacement) || source.includes(normalizedReplacement)) {
  console.log('[patch-nx-workspace-drive-letter] Already patched.');
} else if (source.includes(original)) {
  writeFileSync(
    target,
    source
      .replace(original, replacement)
      .replace(
        'be processed. Compared directly; both come from the same resolution.',
        'be processed. Only Windows drive-letter casing is normalized.',
      ),
  );
  console.log(`[patch-nx-workspace-drive-letter] Patched ${target}`);
} else if (source.includes(normalizedOriginal)) {
  writeFileSync(
    target,
    source.replace(normalizedOriginal, normalizedReplacement),
  );
  console.log(`[patch-nx-workspace-drive-letter] Patched ${target}`);
} else {
  console.warn(
    '[patch-nx-workspace-drive-letter] Unexpected Nx workspace comparison; skipped.',
  );
}
