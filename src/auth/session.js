/**
 * Signed session cookies for Cloudflare Workers.
 *
 * App-agnostic: no app imports, no storage. The session is a stateless
 * HMAC-SHA256-signed payload, so there is nothing to look up on each request.
 *
 * A Google ID token is exchanged for one of these exactly once, at sign-in.
 * Google ID tokens live about an hour; this session lives a week, so users
 * aren't bounced back to Google mid-audit.
 */

import { base64UrlToBytes, bytesToBase64Url } from './google.js';

export const SESSION_TTL_SEC = 7 * 24 * 60 * 60;

async function importHmacKey(secret) {
  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  );
}

/**
 * @param {{ sub: string, email: string, name: string, picture: string }} user
 * @param {string} secret SESSION_SECRET
 * @returns {Promise<string>} `payload.signature`, both base64url
 */
export async function createSessionToken(user, secret) {
  const payload = {
    sub: user.sub,
    email: user.email,
    name: user.name,
    picture: user.picture,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SEC,
  };
  const encoded = bytesToBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const key = await importHmacKey(secret);
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(encoded));
  return `${encoded}.${bytesToBase64Url(new Uint8Array(signature))}`;
}

/**
 * Verify a session token and return its payload, or null if it is missing,
 * tampered with, or expired. Never throws — callers treat null as "signed out".
 *
 * @returns {Promise<{ sub: string, email: string, name: string, picture: string } | null>}
 */
export async function verifySessionToken(token, secret) {
  try {
    if (!token || !secret) return null;

    const [encoded, signature] = token.split('.');
    if (!encoded || !signature) return null;

    const key = await importHmacKey(secret);
    // crypto.subtle.verify compares in constant time.
    const valid = await crypto.subtle.verify(
      'HMAC',
      key,
      base64UrlToBytes(signature),
      new TextEncoder().encode(encoded),
    );
    if (!valid) return null;

    const payload = JSON.parse(new TextDecoder().decode(base64UrlToBytes(encoded)));
    if (typeof payload.exp !== 'number' || payload.exp < Math.floor(Date.now() / 1000)) return null;
    if (!payload.sub) return null;

    return payload;
  } catch {
    return null;
  }
}

export function readCookie(request, name) {
  const header = request.headers.get('Cookie');
  if (!header) return null;
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) return rest.join('=');
  }
  return null;
}

/**
 * HttpOnly so client-side script can never read it; SameSite=Lax so it survives
 * top-level navigation from the front door but not cross-site form posts.
 */
export function buildSessionCookie(name, value, maxAge) {
  return [
    `${name}=${value}`,
    'Path=/',
    'HttpOnly',
    'Secure',
    'SameSite=Lax',
    `Max-Age=${maxAge}`,
  ].join('; ');
}

export function clearSessionCookie(name) {
  return buildSessionCookie(name, '', 0);
}
