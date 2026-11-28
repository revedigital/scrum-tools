import test from 'node:test';
import assert from 'node:assert/strict';
import {opaque,validOpaque,digest,matchesChallenge,trustedUrl,callbackUrl} from '../sso.mjs';
test('random code and PKCE challenge',()=>{const v=opaque();assert.ok(validOpaque(v));assert.notEqual(v,opaque());assert.ok(matchesChallenge(v,digest(v)));assert.equal(matchesChallenge(opaque(),digest(v)),false);assert.equal(matchesChallenge('short',digest(v)),false);});
test('fixed HTTPS callback only',()=>{assert.throws(()=>trustedUrl('http://example.test'));assert.throws(()=>trustedUrl('https://user@example.test'));assert.throws(()=>trustedUrl('https://example.test/?redirect=evil'));const u=trustedUrl('https://duke.example.test/');const result=new URL(callbackUrl(u,opaque(),opaque()));assert.equal(result.origin,u.origin);assert.ok(validOpaque(result.searchParams.get('sso_code')));assert.ok(validOpaque(result.searchParams.get('sso_state')));});
