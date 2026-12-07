// @ts-check
// ESLint flat config. Enforces the folder-boundary rules of docs/09-technical-plan.md §3.6
// and the determinism bans of §3.3 for src/sim.
import js from '@eslint/js';
import globals from 'globals';
import prettier from 'eslint-config-prettier';

const FOLDERS = ['core', 'data', 'sim', 'meta', 'app', 'render', 'audio', 'input', 'ui', 'debug'];

/**
 * Build a no-restricted-imports pattern list that forbids importing the given src folders.
 * Paths in src are always relative, so a folder is matched by `**\/<folder>/**`.
 * @param {string[]} banned
 * @param {string[]} [allow] extra negated globs (exceptions)
 */
function banFolders(banned, allow = []) {
  return banned.map((f) => ({
    group: [`**/${f}/**`, `../${f}`, ...allow],
    message: `Folder rule (docs/09 §3.6): this folder may not import src/${f}.`,
  }));
}

const THREE_BAN = { group: ['three', 'three/*'], message: 'Folder rule (docs/09 §3.6): no three.js here.' };

const SIM_GLOBAL_BANS = [
  'Date',
  'performance',
  'window',
  'document',
  'navigator',
  'localStorage',
  'requestAnimationFrame',
  'setTimeout',
  'setInterval',
  'crypto',
].map((name) => ({
  name,
  message: 'Determinism rule (docs/09 §3.3): the sim knows nothing about time, the DOM or the host.',
}));

const TRANSCENDENTAL = [
  'random',
  'sin',
  'cos',
  'tan',
  'asin',
  'acos',
  'atan',
  'atan2',
  'exp',
  'log',
  'log2',
  'log10',
  'pow',
  'sinh',
  'cosh',
  'tanh',
  'cbrt',
  'hypot',
  'expm1',
  'log1p',
];
const SIM_PROP_BANS = [
  ...TRANSCENDENTAL.map((property) => ({
    object: 'Math',
    property,
    message: 'Determinism rule (docs/09 §3.3): use core/rng streams and core/fmath (+ - * / sqrt only).',
  })),
  { object: 'Date', property: 'now', message: 'No time in the sim.' },
  { object: 'performance', property: 'now', message: 'No time in the sim.' },
];

export default [
  { ignores: ['dist/**', 'node_modules/**', 'art/**', 'reports/**', 'docs/**', 'tools/shot.js'] },
  js.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: 'module',
      globals: { ...globals.browser, ...globals.node },
    },
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      'prefer-const': 'error',
      eqeqeq: ['error', 'always'],
    },
  },
  // ---- core: no dependencies at all
  {
    files: ['src/core/**/*.js'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [THREE_BAN, ...banFolders(FOLDERS.filter((f) => f !== 'core'))] },
      ],
    },
  },
  // ---- data: only core/schema; data only (no functions) except visual mesh recipes
  {
    files: ['src/data/**/*.js'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            THREE_BAN,
            ...banFolders(FOLDERS.filter((f) => f !== 'core' && f !== 'data')),
            { group: ['**/core/*', '!**/core/schema.js'], message: 'data may import core/schema only.' },
          ],
        },
      ],
    },
  },
  {
    files: ['src/data/**/*.js'],
    ignores: ['src/data/visual/meshes.js'],
    rules: {
      'no-restricted-syntax': [
        'error',
        { selector: 'FunctionDeclaration', message: 'Data tables are data only (docs/09 §6.3).' },
        { selector: 'FunctionExpression', message: 'Data tables are data only (docs/09 §6.3).' },
        { selector: 'ArrowFunctionExpression', message: 'Data tables are data only (docs/09 §6.3).' },
      ],
    },
  },
  // ---- sim: core + data only; determinism bans
  {
    files: ['src/sim/**/*.js'],
    languageOptions: { globals: { ...globals.es2021 } },
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [THREE_BAN, ...banFolders(['meta', 'app', 'render', 'audio', 'input', 'ui', 'debug'])] },
      ],
      'no-restricted-globals': ['error', ...SIM_GLOBAL_BANS],
      'no-restricted-properties': ['error', ...SIM_PROP_BANS],
    },
  },
  // ---- render: core, data, sim (read-only), three. No ui/input/app/debug. No mesh raycasts.
  {
    files: ['src/render/**/*.js'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: banFolders(['ui', 'input', 'app', 'debug', 'meta', 'audio']) },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: "Identifier[name='Raycaster']",
          message: 'Picking is grid math (docs/09 §4.5); Raycaster is banned.',
        },
      ],
    },
  },
  // ---- input / ui: core, sim/commands (+ sim read-only views for HUD), render/picking. No three in ui.
  {
    files: ['src/input/**/*.js'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            ...banFolders(['app', 'debug', 'audio', 'meta']),
            { group: ['**/sim/*', '!**/sim/commands.js'], message: 'input may only use sim/commands.' },
            {
              group: ['**/render/*', '!**/render/picking.js'],
              message: 'input may only use render/picking.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/ui/**/*.js'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            THREE_BAN,
            ...banFolders(['app', 'debug', 'audio', 'meta', 'render']),
            {
              group: ['**/sim/*', '!**/sim/commands.js', '!**/sim/constants.js'],
              message: 'ui may only use sim/commands and sim/constants (read-only views come via app).',
            },
          ],
        },
      ],
    },
  },
  // ---- app: everything except debug (debug registers itself via a hook)
  {
    files: ['src/app/**/*.js'],
    rules: {
      'no-restricted-imports': ['error', { patterns: banFolders(['debug']) }],
    },
  },
  prettier,
];
