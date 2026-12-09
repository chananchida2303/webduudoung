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
  'executors',
  'run-commands',
  'running-tasks.js',
);

const originalSnippet = `        // Terminate any task processes on exit
        process.on('exit', () => {
            this.kill();
        });
        process.on('SIGINT', () => {
            this.kill('SIGTERM');
        });
        process.on('SIGTERM', () => {
            this.kill('SIGTERM');
            // no exit here because we expect child processes to terminate which
            // will store results to the cache and will terminate this process
        });
        process.on('SIGHUP', () => {
            this.kill('SIGTERM');
            // no exit here because we expect child processes to terminate which
            // will store results to the cache and will terminate this process
        });`;

const patchedSnippet = `        // Terminate any task processes on exit
        let processListenersRemoved = false;
        const removeProcessListeners = () => {
            if (processListenersRemoved) {
                return;
            }
            processListenersRemoved = true;
            process.removeListener('exit', onProcessExit);
            process.removeListener('SIGINT', onProcessSigint);
            process.removeListener('SIGTERM', onProcessSigterm);
            process.removeListener('SIGHUP', onProcessSighup);
        };
        const onProcessExit = () => {
            this.kill();
        };
        const onProcessSigint = () => {
            this.kill('SIGTERM');
        };
        const onProcessSigterm = () => {
            this.kill('SIGTERM');
            // no exit here because we expect child processes to terminate which
            // will store results to the cache and will terminate this process
        };
        const onProcessSighup = () => {
            this.kill('SIGTERM');
            // no exit here because we expect child processes to terminate which
            // will store results to the cache and will terminate this process
        };
        process.on('exit', onProcessExit);
        process.on('SIGINT', onProcessSigint);
        process.on('SIGTERM', onProcessSigterm);
        process.on('SIGHUP', onProcessSighup);
        this.childProcess.once('error', removeProcessListeners);
        this.childProcess.once('exit', removeProcessListeners);`;

const currentPatchedMarkers = [
  'const removeProcessListeners = () => {',
  "process.on('exit', onProcessExit);",
  'removeProcessListeners();',
];

const candidates = [path.join(nodeModulesRoot, patchTarget)];

let patchedCount = 0;
let alreadyPatchedCount = 0;

for (const candidate of candidates) {
  if (!existsSync(candidate)) {
    continue;
  }

  const source = readFileSync(candidate, 'utf8');

  if (
    source.includes(patchedSnippet) ||
    currentPatchedMarkers.every((marker) => source.includes(marker))
  ) {
    alreadyPatchedCount += 1;
    continue;
  }

  if (!source.includes(originalSnippet)) {
    console.warn(
      `[patch-nx-run-commands-listeners] Skipped unexpected file shape: ${candidate}`,
    );
    continue;
  }

  writeFileSync(candidate, source.replace(originalSnippet, patchedSnippet));
  patchedCount += 1;
  console.log(`[patch-nx-run-commands-listeners] Patched ${candidate}`);
}

if (patchedCount === 0 && alreadyPatchedCount === 0) {
  console.warn(
    '[patch-nx-run-commands-listeners] No Nx run-commands bundle found to patch.',
  );
}
