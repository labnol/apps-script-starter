import appsScript from '@labnol/js-config/eslint/appsscript';
import globals from 'globals';

export default [
  ...appsScript,
  {
    files: ['**/*.test.js', '**/*.spec.js'],
    languageOptions: { globals: { ...globals.jest, ...globals.node } },
    rules: {
      'import-x/no-extraneous-dependencies': ['error', { devDependencies: true }],
      'no-console': 'off',
    },
  },
  // Sheet custom functions are copied into the Apps Script project as scripts.
  {
    files: ['functions/**/*.js'],
    languageOptions: { sourceType: 'script' },
  },
];
