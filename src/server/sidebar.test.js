import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { describe, it } from 'node:test';

import * as exported from '../index.js';
import { onOpen, showSidebar } from './sidebar.js';

describe('onOpen', () => {
  it('adds a menu whose item calls a function that Apps Script can reach', () => {
    const menu = {
      items: [],
      addItem: (caption, functionName) => menu.items.push({ caption, functionName }) && menu,
      addToUi: () => Object.assign(menu, { added: true }),
    };
    globalThis.SpreadsheetApp = { getUi: () => ({ createMenu: (caption) => Object.assign(menu, { caption }) }) };

    onOpen();

    assert.equal(menu.caption, 'Starter Kit');
    assert.equal(menu.added, true);
    assert.equal(menu.items.length, 1);
    // Menu items call global functions by name, and only exports of src/index.js become global.
    assert.ok(Object.keys(exported).includes(menu.items[0].functionName));
  });
});

describe('showSidebar', () => {
  it('opens a sidebar with an html file that exists', () => {
    const output = { setTitle: (title) => Object.assign(output, { title }) };
    let shown;
    globalThis.HtmlService = { createHtmlOutputFromFile: (file) => Object.assign(output, { file }) };
    globalThis.SpreadsheetApp = { getUi: () => ({ showSidebar: (html) => (shown = html) }) };

    showSidebar();

    assert.equal(shown, output);
    assert.ok(existsSync(`src/html/${output.file}`), `src/html/${output.file} is missing`);
    assert.equal(output.title, 'Google Apps Script');
  });
});
