import appsScript from '@labnol/js-config/eslint/appsscript';

export default [
  // The preset matches HTML files, and the JavaScript parser cannot read them.
  { ignores: ['**/*.html'] },
  ...appsScript,
  {
    files: ['**/*.test.js', '**/*.spec.js'],
    languageOptions: {
      globals: {
        afterAll: 'readonly',
        afterEach: 'readonly',
        beforeAll: 'readonly',
        beforeEach: 'readonly',
        describe: 'readonly',
        expect: 'readonly',
        it: 'readonly',
        jest: 'readonly',
        test: 'readonly',
      },
    },
    rules: {
      'import-x/no-extraneous-dependencies': ['error', { devDependencies: true }],
      'no-console': 'off',
    },
  },
  // Sheet custom functions are global entry points, copied into the Apps Script project as-is.
  {
    files: ['functions/**/*.js'],
    rules: { 'no-unused-vars': 'off' },
  },
];
