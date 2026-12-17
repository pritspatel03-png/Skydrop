// Flat ESLint config shared by all TS packages. Per-package configs extend this.
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import prettier from 'eslint-config-prettier';
import globals from 'globals';

export default tseslint.config(
  {
    ignores: [
      '**/.venv/**',
      '**/dist/**',
      '**/build/**',
      '**/node_modules/**',
      '**/.expo/**',
      '**/coverage/**',
      '**/*.generated.*',
      'packages/shared/src/api/types.ts',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: {
      globals: { ...globals.node },
    },
  },
  {
    // CommonJS tooling/config files and jest setup: allow require() and jest globals.
    files: [
      '**/*.config.js',
      '**/*.config.cjs',
      '**/babel.config.js',
      '**/metro.config.js',
      '**/jest-setup.js',
      '**/jest/**/*.js',
    ],
    languageOptions: {
      globals: { ...globals.node, ...globals.jest },
    },
    rules: {
      '@typescript-eslint/no-require-imports': 'off',
    },
  },
  prettier,
);
