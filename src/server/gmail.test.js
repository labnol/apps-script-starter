import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';

import { getGmailAliases } from './gmail.js';

const mockSendAs = (list) => {
  globalThis.Gmail = { Users: { Settings: { SendAs: { list } } } };
};

describe('getGmailAliases', () => {
  let logs;

  beforeEach(() => {
    logs = [];
    globalThis.Logger = { log: (message) => logs.push(message) };
    globalThis.Session = { getActiveUser: () => ({ getEmail: () => 'me@example.com' }) };
  });

  it('returns the send-as addresses of the user', () => {
    mockSendAs(() => ({ sendAs: [{ sendAsEmail: 'me@example.com' }, { sendAsEmail: 'alias@example.com' }] }));
    assert.deepEqual(getGmailAliases(), ['me@example.com', 'alias@example.com']);
  });

  it('asks Gmail for the authenticated user', () => {
    let userId;
    mockSendAs((id) => {
      userId = id;
      return {};
    });
    getGmailAliases();
    assert.equal(userId, 'me');
  });

  it('falls back to the account email when there are no aliases', () => {
    mockSendAs(() => ({}));
    assert.deepEqual(getGmailAliases(), ['me@example.com']);
    assert.deepEqual(logs, []);
  });

  it('logs the error and falls back to the account email when Gmail fails', () => {
    mockSendAs(() => {
      throw new Error('Gmail API is not enabled');
    });
    assert.deepEqual(getGmailAliases(), ['me@example.com']);
    assert.deepEqual(logs, ['Gmail API is not enabled']);
  });
});
