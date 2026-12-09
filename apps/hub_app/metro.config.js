// Metro config for the npm-workspaces monorepo: watch the repo root so shared
// packages (packages/*) resolve, and resolve modules from both the app and root.
const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '../..');

const config = getDefaultConfig(projectRoot);

config.watchFolders = [workspaceRoot];
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(workspaceRoot, 'node_modules'),
];
// Our shared package uses the "exports" field (e.g. @skydrop/shared/tokens).
config.resolver.unstable_enablePackageExports = true;

module.exports = config;
