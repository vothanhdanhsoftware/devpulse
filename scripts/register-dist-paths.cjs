'use strict';

const Module = require('node:module');
const path = require('node:path');

const appName = process.env.DEVPULSE_APP || 'api';
const distRoot = path.resolve(process.cwd(), 'dist/apps', appName);

const aliasMap = [
  ['@common/', path.join(distRoot, 'apps/api/src/common/')],
  ['@common', path.join(distRoot, 'apps/api/src/common/index.js')],
  ['@devpulse/shared-types', path.join(distRoot, 'shared/shared-types/src/index.js')],
  [
    '@devpulse/shared-constants',
    path.join(distRoot, 'shared/shared-constants/src/index.js'),
  ],
  ['@devpulse/shared-utils', path.join(distRoot, 'shared/shared-utils/src/index.js')],
  [
    '@devpulse/shared-validation',
    path.join(distRoot, 'shared/shared-validation/src/index.js'),
  ],
];

const originalResolveFilename = Module._resolveFilename;

Module._resolveFilename = function resolveAlias(request, parent, isMain, options) {
  for (const [alias, target] of aliasMap) {
    if (request === alias) {
      return originalResolveFilename.call(this, target, parent, isMain, options);
    }
    if (alias.endsWith('/') && request.startsWith(alias)) {
      const mapped = target + request.slice(alias.length);
      return originalResolveFilename.call(this, mapped, parent, isMain, options);
    }
  }
  return originalResolveFilename.call(this, request, parent, isMain, options);
};
