import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { describe, it } from 'node:test';

import { doGet } from './webapp.js';

describe('doGet', () => {
  it('serves an html file that exists, with a title and the default frame options', () => {
    const output = {
      setTitle: (title) => Object.assign(output, { title }),
      setXFrameOptionsMode: (mode) => Object.assign(output, { mode }),
    };
    globalThis.HtmlService = {
      XFrameOptionsMode: { DEFAULT: 'DEFAULT' },
      createHtmlOutputFromFile: (file) => Object.assign(output, { file }),
    };

    assert.equal(doGet(), output);
    assert.ok(existsSync(`src/html/${output.file}`), `src/html/${output.file} is missing`);
    assert.equal(output.title, 'Google Apps Script');
    assert.equal(output.mode, 'DEFAULT');
  });
});
