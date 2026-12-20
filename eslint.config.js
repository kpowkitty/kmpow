import { includeIgnoreFile } from '@eslint/compat';
import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import { fileURLToPath } from 'node:url';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';

const VITEST_GLOBALS = Object.fromEntries(
  ['describe', 'test', 'it', 'expect', 'vi', 'beforeAll', 'afterAll', 'beforeEach', 'afterEach'].map((name) => [name, 'readonly']),
);

export default defineConfig([
  includeIgnoreFile(fileURLToPath(new URL('.gitignore', import.meta.url))), // lint skips what git skips
  globalIgnores(['.yarn']), // committed, but Yarn's own code
  {
    files: ['**/*.{js,jsx,mjs}'],
    extends: [js.configs.recommended, reactHooks.configs.flat.recommended],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  {
    files: ['src/**/*.{js,jsx}'], // only app code is hot-reloaded
    extends: [reactRefresh.configs.vite],
  },
  {
    files: ['vite.config.js', 'eslint.config.js', 'scripts/**'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['tests/frontend/**'],
    languageOptions: { globals: { ...globals.node, ...VITEST_GLOBALS } },
  },
]);
