// Exercises the auth module's crypto against a locally-generated RSA key,
// standing in for Google's JWKS.
const BASE = new URL('.', import.meta.url).pathname;

const enc = new TextEncoder();
const b64url = (bytes) => Buffer.from(bytes).toString('base64url');

const { publicKey, privateKey } = await crypto.subtle.generateKey(
  { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
  true, ['sign', 'verify'],
);
const jwk = await crypto.subtle.exportKey('jwk', publicKey);
const KID = 'test-key-1';
const CLIENT_ID = '123.apps.googleusercontent.com';

// Stub Google's JWKS endpoint before importing the module under test.
let jwksHits = 0;
globalThis.fetch = async (url) => {
  if (String(url).includes('oauth2/v3/certs')) {
    jwksHits++;
    return new Response(JSON.stringify({ keys: [{ ...jwk, kid: KID, use: 'sig', alg: 'RS256' }] }), {
      headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=3600' },
    });
  }
  throw new Error(`unexpected fetch: ${url}`);
};

const { verifyGoogleIdToken } = await import(`${BASE}/google.js`);
const { createSessionToken, verifySessionToken } = await import(`${BASE}/session.js`);

async function makeToken({ kid = KID, alg = 'RS256', claims = {}, sign = true }) {
  const header = b64url(enc.encode(JSON.stringify({ alg, kid, typ: 'JWT' })));
  const now = Math.floor(Date.now() / 1000);
  const payload = b64url(enc.encode(JSON.stringify({
    iss: 'https://accounts.google.com', aud: CLIENT_ID, sub: 'user-abc',
    email: 'a@b.co', name: 'A B', picture: 'p', email_verified: true,
    iat: now, exp: now + 3600, ...claims,
  })));
  const sig = sign
    ? b64url(new Uint8Array(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', privateKey, enc.encode(`${header}.${payload}`))))
    : b64url(enc.encode('nope'));
  return `${header}.${payload}.${sig}`;
}

let pass = 0, fail = 0;
const check = (name, ok, detail = '') => {
  if (ok) { pass++; console.log(`  ok    ${name}`); }
  else { fail++; console.log(`  FAIL  ${name} ${detail}`); }
};
const rejects = async (name, token, aud = CLIENT_ID) => {
  try { await verifyGoogleIdToken(token, aud); check(name, false, '(accepted!)'); }
  catch (e) { check(name, true, `→ ${e.message}`); }
};

console.log('\nGoogle ID token verification');
const good = await verifyGoogleIdToken(await makeToken({}), CLIENT_ID);
check('accepts a valid token', good.sub === 'user-abc' && good.email === 'a@b.co');
await rejects('rejects a bad signature', await makeToken({ sign: false }));
await rejects('rejects a tampered payload', (await makeToken({})).replace(/\.(.*)\./, '.eyJzdWIiOiJhdHRhY2tlciJ9.'));
await rejects('rejects alg=none', await makeToken({ alg: 'none' }));
await rejects('rejects HS256 (algorithm confusion)', await makeToken({ alg: 'HS256' }));
await rejects('rejects an expired token', await makeToken({ claims: { exp: Math.floor(Date.now() / 1000) - 7200 } }));
await rejects('rejects a foreign issuer', await makeToken({ claims: { iss: 'https://evil.example' } }));
await rejects('rejects a token for another app', await makeToken({ claims: { aud: 'other.apps.googleusercontent.com' } }));
await rejects('rejects an unknown key id', await makeToken({ kid: 'rotated-away' }));
await rejects('rejects a malformed token', 'not.a.jwt');
try { await verifyGoogleIdToken(await makeToken({}), ''); check('rejects when client id unset', false, '(accepted!)'); }
catch { check('rejects when client id unset', true); }

console.log('\nSession cookie');
const SECRET = 'a-long-random-test-secret-value-here';
const token = await createSessionToken({ sub: 'user-abc', email: 'a@b.co', name: 'A B', picture: 'p' }, SECRET);
check('round-trips a valid session', (await verifySessionToken(token, SECRET))?.sub === 'user-abc');
check('rejects a wrong secret', (await verifySessionToken(token, 'different-secret')) === null);
const [pl, sg] = token.split('.');
check('rejects a tampered payload', (await verifySessionToken(`${b64url(enc.encode(JSON.stringify({ sub: 'attacker', exp: 2 ** 31 })))}.${sg}`, SECRET)) === null);
check('rejects a tampered signature', (await verifySessionToken(`${pl}.${b64url(enc.encode('forged'))}`, SECRET)) === null);
check('rejects garbage', (await verifySessionToken('garbage', SECRET)) === null);
check('rejects empty', (await verifySessionToken('', SECRET)) === null && (await verifySessionToken(null, SECRET)) === null);
const expired = await createSessionToken({ sub: 'u', email: '', name: '', picture: '' }, SECRET);
const [ep] = expired.split('.');
const expPayload = JSON.parse(Buffer.from(ep, 'base64url').toString());
expPayload.exp = Math.floor(Date.now() / 1000) - 10;
const reEnc = b64url(enc.encode(JSON.stringify(expPayload)));
const key = await crypto.subtle.importKey('raw', enc.encode(SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
const reSig = b64url(new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(reEnc))));
check('rejects a correctly-signed but expired session', (await verifySessionToken(`${reEnc}.${reSig}`, SECRET)) === null);

console.log(`\nJWKS fetches: ${jwksHits} (cached across calls, +1 refetch per unknown kid)`);
console.log(`${pass} passed, ${fail} failed\n`);
process.exit(fail ? 1 : 0);
