import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const rootPkg = JSON.parse(
  fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'),
);

function readArg(prefix, fallback) {
  const found = process.argv.find((arg) => arg.startsWith(`${prefix}=`));
  return found ? found.slice(prefix.length + 1).trim() : fallback;
}

const rawScope = readArg('--scope', '@devpulse');
const scope = rawScope.startsWith('@') ? rawScope : `@${rawScope}`;
const version = readArg('--version', rootPkg.version || '0.1.0');

const publishRoot = path.join(rootDir, 'dist', 'publish');
const nodeOutDir = path.join(publishRoot, 'node-sdk');
const nestOutDir = path.join(publishRoot, 'nestjs-sdk');

fs.rmSync(publishRoot, { recursive: true, force: true });
fs.mkdirSync(nodeOutDir, { recursive: true });
fs.mkdirSync(nestOutDir, { recursive: true });

const tscBin = path.join(rootDir, 'node_modules', '.bin', 'tsc');

function compilePackage(tsConfigPath, outDir, rootSrcDir) {
  execFileSync(
    tscBin,
    [
      '-p',
      tsConfigPath,
      '--rootDir',
      rootSrcDir,
      '--outDir',
      path.join(outDir, 'dist'),
      '--declaration',
      'true',
      '--sourceMap',
      'false',
      '--declarationMap',
      'false',
    ],
    { stdio: 'inherit', cwd: rootDir },
  );
}

// 1. Build @<scope>/node-sdk (zero runtime dependencies)
compilePackage(
  'packages/node-sdk/tsconfig.json',
  nodeOutDir,
  'packages/node-sdk/src',
);
fs.copyFileSync(
  path.join(rootDir, 'packages/node-sdk/README.md'),
  path.join(nodeOutDir, 'README.md'),
);

const nodePkgName = `${scope}/node-sdk`;
const nodePkgJson = {
  name: nodePkgName,
  version,
  description:
    'Lightweight fail-open Node.js & Express telemetry SDK for DevPulse',
  license: 'MIT',
  main: './dist/index.js',
  types: './dist/index.d.ts',
  files: ['dist', 'README.md'],
  engines: {
    node: '>=18.0.0',
  },
  keywords: ['devpulse', 'telemetry', 'apm', 'monitoring', 'nodejs', 'express'],
  publishConfig: {
    access: 'public',
  },
};

fs.writeFileSync(
  path.join(nodeOutDir, 'package.json'),
  `${JSON.stringify(nodePkgJson, null, 2)}\n`,
);

// 2. Build @<scope>/nestjs-sdk against built node-sdk declarations (keeps output strictly self-contained)
const tempNestTsConfigPath = path.join(publishRoot, 'tsconfig.nestjs-publish.json');
fs.writeFileSync(
  tempNestTsConfigPath,
  `${JSON.stringify(
    {
      extends: '../../packages/nestjs-sdk/tsconfig.json',
      compilerOptions: {
        baseUrl: '../..',
        rootDir: '../../packages/nestjs-sdk/src',
        outDir: './nestjs-sdk/dist',
        declaration: true,
        sourceMap: false,
        declarationMap: false,
        paths: {
          '@devpulse/node-sdk': ['dist/publish/node-sdk/dist/index.d.ts'],
        },
      },
      include: ['../../packages/nestjs-sdk/src/**/*.ts'],
    },
    null,
    2,
  )}\n`,
);
execFileSync(tscBin, ['-p', tempNestTsConfigPath], {
  stdio: 'inherit',
  cwd: rootDir,
});
fs.rmSync(tempNestTsConfigPath, { force: true });
fs.copyFileSync(
  path.join(rootDir, 'packages/nestjs-sdk/README.md'),
  path.join(nestOutDir, 'README.md'),
);

// If publishing under a custom npm scope, rewrite @devpulse/node-sdk imports in dist/
if (scope !== '@devpulse') {
  const nestDistDir = path.join(nestOutDir, 'dist');
  for (const file of fs.readdirSync(nestDistDir)) {
    if (!file.endsWith('.js') && !file.endsWith('.d.ts')) {
      continue;
    }
    const filePath = path.join(nestDistDir, file);
    const content = fs.readFileSync(filePath, 'utf8');
    const updated = content.replaceAll('@devpulse/node-sdk', nodePkgName);
    fs.writeFileSync(filePath, updated);
  }
}

const nestPkgName = `${scope}/nestjs-sdk`;
const nestPkgJson = {
  name: nestPkgName,
  version,
  description: 'Official NestJS telemetry & error tracking SDK for DevPulse',
  license: 'MIT',
  main: './dist/index.js',
  types: './dist/index.d.ts',
  files: ['dist', 'README.md'],
  engines: {
    node: '>=18.0.0',
  },
  dependencies: {
    [nodePkgName]: `^${version}`,
  },
  peerDependencies: {
    '@nestjs/common': '>=10.0.0',
    '@nestjs/core': '>=10.0.0',
    rxjs: '>=7.0.0',
  },
  keywords: ['devpulse', 'nestjs', 'telemetry', 'apm', 'error-tracking'],
  publishConfig: {
    access: 'public',
  },
};

fs.writeFileSync(
  path.join(nestOutDir, 'package.json'),
  `${JSON.stringify(nestPkgJson, null, 2)}\n`,
);

console.log('\nPrepared clean npm publish artifacts:');
console.log(`  - ${nodePkgName}@${version} -> dist/publish/node-sdk`);
console.log(`  - ${nestPkgName}@${version} -> dist/publish/nestjs-sdk`);
console.log('\nDry-run check:');
console.log('  cd dist/publish/node-sdk && npm pack --dry-run');
console.log('  cd dist/publish/nestjs-sdk && npm pack --dry-run');
console.log('\nPublish to npmjs.com (free for public packages):');
console.log('  cd dist/publish/node-sdk && npm publish --access public');
console.log('  cd dist/publish/nestjs-sdk && npm publish --access public\n');
