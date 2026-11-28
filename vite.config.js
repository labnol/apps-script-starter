import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vite';
import { viteStaticCopy } from 'vite-plugin-static-copy';

import { viteExposeGasFunctions } from './vite-plugins/gas-expose.js';

const filename = fileURLToPath(import.meta.url);
const directory = dirname(filename);

const targets = [
  {
    src: 'node_modules/apps-script-oauth2/dist/OAuth2.gs',
    dest: '.',
    rename: { stripBase: true },
  },
  { src: 'src/html/*.html', dest: '.', rename: { stripBase: true } },
  { src: 'functions/**/*.js', dest: '.', rename: { stripBase: true } },
  { src: 'appsscript.json', dest: '.', rename: { stripBase: true } },
];

export default defineConfig(({ mode }) => ({
  plugins: [viteExposeGasFunctions(), viteStaticCopy({ targets })],
  resolve: {
    alias: {
      '@': resolve(directory, './src'),
    },
  },
  build: {
    target: 'es2020',
    minify: mode === 'development' ? false : 'oxc',
    outDir: resolve(directory, 'dist'),
    emptyOutDir: true,
    lib: {
      entry: resolve(directory, 'src/index.js'),
      name: 'app',
      formats: ['iife'],
    },
    rolldownOptions: {
      output: {
        entryFileNames: 'code.js',
      },
    },
  },
}));
