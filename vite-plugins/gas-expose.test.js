import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { viteExposeGasFunctions } from './gas-expose.js';

const IIFE_LIB = { name: 'app', formats: ['iife'] };

const expose = (exports, lib = IIFE_LIB) => {
  const warnings = [];
  const context = {
    warn: (message) => warnings.push(message),
    error: (message) => {
      throw new Error(message);
    },
  };
  const entry = { type: 'chunk', isEntry: true, exports, code: 'var app = {};' };
  const plugin = viteExposeGasFunctions();
  plugin.configResolved.call(context, { build: { lib } });
  plugin.generateBundle.call(context, {}, { 'code.js': entry });
  return { code: entry.code, warnings };
};

describe('viteExposeGasFunctions', () => {
  it('appends a global function for each export', () => {
    const { code, warnings } = expose(['doGet', 'onOpen']);
    assert.equal(
      code,
      [
        'var app = {};',
        '',
        'function doGet(...args) { return app.doGet(...args); }',
        'function onOpen(...args) { return app.onOpen(...args); }',
      ].join('\n')
    );
    assert.deepEqual(warnings, []);
  });

  it('calls the exports through the configured library name', () => {
    const { code } = expose(['doGet'], { name: 'MyAddon', formats: ['iife'] });
    assert.match(code, /return MyAddon\.doGet\(\.\.\.args\);/);
  });

  it('skips the default export and names that cannot be functions', () => {
    const { code, warnings } = expose(['default', 'my-fn', 'doGet']);
    assert.doesNotMatch(code, /function (default|my-fn)/);
    assert.match(code, /function doGet\(/);
    assert.equal(warnings.length, 2);
  });

  it('warns and leaves the code alone when nothing is exported', () => {
    const { code, warnings } = expose([]);
    assert.equal(code, 'var app = {};');
    assert.equal(warnings.length, 1);
  });

  it('ignores chunks that are not the entry', () => {
    const chunk = { type: 'chunk', isEntry: false, exports: ['helper'], code: 'var helper;' };
    const plugin = viteExposeGasFunctions();
    plugin.configResolved({ build: { lib: IIFE_LIB } });
    plugin.generateBundle({}, { 'helper.js': chunk });
    assert.equal(chunk.code, 'var helper;');
  });

  it('rejects a build that is not an iife library', () => {
    assert.throws(() => expose(['doGet'], { name: 'app', formats: ['es'] }), /iife/);
    assert.throws(() => expose(['doGet'], { formats: ['iife'] }), /build\.lib\.name/);
    assert.throws(() => expose(['doGet'], false), /iife/);
  });
});
