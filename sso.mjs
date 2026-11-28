import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

export const opaque = () => randomBytes(32).toString('base64url');
export const validOpaque = value => typeof value === 'string' && /^[A-Za-z0-9_-]{43}$/.test(value);
export const digest = value => createHash('sha256').update(value).digest('base64url');
export function matchesChallenge(verifier, challenge) {
  return validOpaque(verifier) && validOpaque(challenge) && timingSafeEqual(Buffer.from(digest(verifier)), Buffer.from(challenge));
}
export function trustedUrl(raw) {
  if (!raw) return null;
  const u = new URL(raw);
  if (u.protocol !== 'https:' || u.username || u.password || u.search || u.hash) throw new Error('Configured tool URL must be HTTPS without query or fragment');
  return u;
}
export function callbackUrl(url, code, state) {
  const result = new URL(url);
  result.searchParams.set('sso_code', code);
  result.searchParams.set('sso_state', state);
  return result.toString();
}
