import test from 'node:test';
import assert from 'node:assert/strict';
import { formatAuthError } from '../src/auth-errors.js';

test('formatAuthError explains unauthorized-domain with the exact hostname', () => {
  const msg = formatAuthError(
    { code: 'auth/unauthorized-domain' },
    'ais-dev-example.run.app'
  );
  assert.match(msg, /ais-dev-example\.run\.app/);
  assert.match(msg, /Authorized domains/);
});

test('formatAuthError uses a unified message for credential errors to prevent enumeration', () => {
  const m1 = formatAuthError({ code: 'auth/user-not-found' });
  const m2 = formatAuthError({ code: 'auth/wrong-password' });
  const m3 = formatAuthError({ code: 'auth/invalid-credential' });
  assert.equal(m1, m2);
  assert.equal(m2, m3);
  assert.match(m1, /Email ou mot de passe incorrect/);
});

test('formatAuthError handles disabled providers, blocked popups, and unknown errors', () => {
  assert.match(
    formatAuthError({ code: 'auth/operation-not-allowed' }),
    /n’est pas activé/
  );
  assert.match(
    formatAuthError({ code: 'auth/popup-blocked' }),
    /bloquée par le navigateur/
  );
  assert.match(
    formatAuthError({ code: 'auth/unknown-code' }),
    /Cette opération a échoué/
  );
});
