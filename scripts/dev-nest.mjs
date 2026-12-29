import { spawn, spawnSync } from 'node:child_process';
import path from 'node:path';

const appName = process.argv[2];
if (!appName) {
  console.error('Usage: node scripts/dev-nest.mjs <api|monitor-worker|telemetry-worker>');
  process.exit(1);
}

const rootDir = process.cwd();
const tsconfigPath = path.join(rootDir, 'apps', appName, 'tsconfig.json');
const entryFile = path.join(
  rootDir,
  'dist',
  'apps',
  appName,
  'apps',
  appName,
  'src',
  'main.js',
);
const registerScript = path.join(rootDir, 'scripts', 'register-dist-paths.cjs');
const tscBin = path.join(rootDir, 'node_modules', '.bin', 'tsc');

// Initial compile using real tsc so NestJS emitDecoratorMetadata is emitted
const initialBuild = spawnSync(tscBin, ['-p', tsconfigPath], {
  stdio: 'inherit',
  cwd: rootDir,
});

if (initialBuild.status !== 0) {
  process.exit(initialBuild.status ?? 1);
}

const env = {
  ...process.env,
  DEVPULSE_APP: appName,
};

const tscWatcher = spawn(
  tscBin,
  ['-p', tsconfigPath, '--watch', '--preserveWatchOutput'],
  { stdio: 'inherit', cwd: rootDir, env },
);

const nodeWatcher = spawn(
  process.execPath,
  ['--watch', '--require', registerScript, entryFile],
  { stdio: 'inherit', cwd: rootDir, env },
);

function shutdown() {
  tscWatcher.kill('SIGTERM');
  nodeWatcher.kill('SIGTERM');
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

nodeWatcher.on('exit', (code) => {
  if (code !== null && code !== 0) {
    tscWatcher.kill('SIGTERM');
    process.exit(code);
  }
});
