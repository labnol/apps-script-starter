import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import queryString from 'query-string';

import { createQueryString, makeQueryString } from './http.js';

describe('createQueryString', () => {
  it('creates a query string from an object', () => {
    const baseUrl = 'https://example.com';
    const data = {
      name: 'amit',
      location: 'india',
      interests: ['workspace', 'apps script'],
    };
    const url = createQueryString(baseUrl, data);
    const parsed = queryString.parse(url.split('?')[1], { arrayFormat: 'bracket' });
    assert.deepEqual({ ...parsed }, data);
  });

  it('keeps the keys in the order they were given', () => {
    assert.equal(createQueryString('https://example.com', { b: 1, a: 2 }), 'https://example.com?b=1&a=2');
  });

  it('encodes values and writes arrays with brackets', () => {
    const url = createQueryString('https://example.com', { q: 'apps script & more', tags: ['a', 'b'] });
    assert.equal(url, 'https://example.com?q=apps%20script%20%26%20more&tags[]=a&tags[]=b');
  });
});

describe('makeQueryString', () => {
  it('logs the sample url', () => {
    const logs = [];
    globalThis.Logger = { log: (message) => logs.push(message) };
    makeQueryString();
    assert.deepEqual(logs, [
      'URL: https://example.com?name=amit&location=india&interests[]=workspace&interests[]=apps%20script',
    ]);
  });
});
