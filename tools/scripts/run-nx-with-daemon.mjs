import { spawn } from 'node:child_process';
import { existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const nxArgs = process.argv.slice(2);
const scriptPath = fileURLToPath(import.meta.url);
const scriptDir = path.dirname(scriptPath);
const repoRoot = path.resolve(scriptDir, '..', '..');
const daemonDisabledPath = path.join(
  repoRoot,
  '.nx',
  'workspace-data',
  'd',
  'disabled',
);
const npmCliPath = process.env.npm_execpath;

if (nxArgs.length === 0) {
  console.error(
    'Usage: node tools/scripts/run-nx-with-daemon.mjs <nx-args...>',
  );
  process.exit(1);
}

if (existsSync(daemonDisabledPath)) {
  rmSync(daemonDisabledPath, { force: true });
}

const environment = {
  ...process.env,
  NX_DAEMON: 'true',
};

let finished = false;

const wireChild = (child, allowFallback) => {
  child.once('exit', (code, signal) => {
    if (finished) {
      return;
    }

    finished = true;

    if (signal) {
      process.kill(process.pid, signal);
      return;
    }

    process.exit(code ?? 1);
  });

  child.once('error', (error) => {
    if (
      allowFallback &&
      npmCliPath &&
      (error.code === 'ENOENT' || error.code === 'EINVAL')
    ) {
      const npmChild = spawn(
        process.execPath,
        [npmCliPath, 'exec', 'nx', '--', ...nxArgs],
        {
          stdio: 'inherit',
          env: environment,
        },
      );

      wireChild(npmChild, false);
      return;
    }

    if (finished) {
      return;
    }

    finished = true;
    console.error(error);
    process.exit(1);
  });
};

const bunChild = spawn('bun', ['x', 'nx', ...nxArgs], {
  stdio: 'inherit',
  env: environment,
});

wireChild(bunChild, true);
