import assert from 'node:assert/strict';
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import { runInNewContext } from 'node:vm';

import { build } from 'vite';

import * as source from '../src/index.js';

describe('generated files', () => {
  let outDir;
  const read = (file) => readFile(join(outDir, file), 'utf8');

  before(async () => {
    outDir = await mkdtemp(join(tmpdir(), 'apps-script-starter-'));
    await build({ logLevel: 'silent', build: { outDir } });
  });

  after(() => rm(outDir, { recursive: true }));

  it('writes only the files that clasp pushes', async () => {
    const files = await readdir(outDir);
    assert.deepEqual(files.toSorted(), ['appsscript.json', 'code.js', 'currency.js', 'double.js', 'index.html']);
  });

  it('exposes every export of src/index.js as a global function', async () => {
    const sandbox = {};
    runInNewContext(await read('code.js'), sandbox);
    for (const name of Object.keys(source)) {
      assert.equal(typeof sandbox[name], 'function', `${name} is not a global function`);
    }
  });

  it('global functions call the bundled code', async () => {
    const sandbox = {};
    runInNewContext(await read('code.js'), sandbox);
    assert.equal(
      sandbox.createQueryString('https://example.com', { tags: ['a', 'b'] }),
      'https://example.com?tags[]=a&tags[]=b'
    );
  });

  it('copies the custom functions as global functions', async () => {
    const sandbox = {};
    runInNewContext(await read('currency.js'), sandbox);
    runInNewContext(await read('double.js'), sandbox);
    assert.equal(typeof sandbox.USDTOINR(1), 'number');
    assert.deepEqual(sandbox.DOUBLE([1, 2]), [2, 4]);
  });

  it('copies the manifest unchanged', async () => {
    assert.equal(await read('appsscript.json'), await readFile('appsscript.json', 'utf8'));
  });

  it('copies the html file that doGet serves', async () => {
    assert.equal(await read('index.html'), await readFile('src/html/index.html', 'utf8'));
  });
});
