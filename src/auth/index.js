/**
 * Suite auth module — sign-in, session, and request authorization.
 *
 * App-agnostic by design. It knows about Google, cookies, and WebCrypto; it
 * knows nothing about audits, teams, or R2. Ritual Builder is expected to
 * import this same module (ported to TypeScript) so both apps share one
 * identity implementation keyed by the Google `sub`.
 *
 * Routes handled:
 *   POST   /api/auth/session   { credential } -> verify Google ID token, set cookie
 *   GET    /api/auth/me        -> current user, or 401
 *   DELETE /api/auth/session   -> sign out
 *
 * Everything else calls requireUser() and gets a trusted `sub` — or a 401.
 */

import { verifyGoogleIdToken } from './google.js';
import {
  SESSION_TTL_SEC,
  buildSessionCookie,
  clearSessionCookie,
  createSessionToken,
  readCookie,
  verifySessionToken,
} from './session.js';

export const SESSION_COOKIE = 'tra_session';

/**
 * Fail closed. A missing secret must never silently degrade into an
 * unauthenticated or weakly-signed session.
 */
function requireConfig(env) {
  if (!env.SESSION_SECRET) throw new Error('SESSION_SECRET is not configured');
  if (!env.GOOGLE_CLIENT_ID) throw new Error('GOOGLE_CLIENT_ID is not configured');
}

function json(body, status, headers) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...headers, 'Content-Type': 'application/json' },
  });
}

/**
 * The only trusted source of a user identity in the app.
 *
 * @returns {Promise<{ sub: string, email: string, name: string, picture: string } | null>}
 */
export async function getUser(request, env) {
  if (!env.SESSION_SECRET) return null;
  return verifySessionToken(readCookie(request, SESSION_COOKIE), env.SESSION_SECRET);
}

/**
 * Handles /api/auth/* and returns null for anything else, so the caller can
 * fall through to its own routes.
 */
export async function handleAuthRoutes(request, env, corsHeaders) {
  const { pathname } = new URL(request.url);
  if (!pathname.startsWith('/api/auth/')) return null;

  if (pathname === '/api/auth/session' && request.method === 'POST') {
    try {
      requireConfig(env);
    } catch (error) {
      console.error('Auth misconfigured:', error.message);
      return json({ error: 'Authentication is not configured' }, 500, corsHeaders);
    }

    let credential;
    try {
      ({ credential } = await request.json());
    } catch {
      return json({ error: 'Invalid request body' }, 400, corsHeaders);
    }

    let user;
    try {
      user = await verifyGoogleIdToken(credential, env.GOOGLE_CLIENT_ID);
    } catch (error) {
      // Log the reason, but don't hand it to the caller — it only helps an
      // attacker tune a forged token.
      console.warn('Rejected Google credential:', error.message);
      return json({ error: 'Sign-in failed' }, 401, corsHeaders);
    }

    const token = await createSessionToken(user, env.SESSION_SECRET);
    return json({ user: publicUser(user) }, 200, {
      ...corsHeaders,
      'Set-Cookie': buildSessionCookie(SESSION_COOKIE, token, SESSION_TTL_SEC),
    });
  }

  if (pathname === '/api/auth/me' && request.method === 'GET') {
    const user = await getUser(request, env);
    if (!user) return json({ error: 'Not signed in' }, 401, corsHeaders);
    return json({ user: publicUser(user) }, 200, corsHeaders);
  }

  if (pathname === '/api/auth/session' && request.method === 'DELETE') {
    return json({ success: true }, 200, {
      ...corsHeaders,
      'Set-Cookie': clearSessionCookie(SESSION_COOKIE),
    });
  }

  return json({ error: 'Not Found' }, 404, corsHeaders);
}

function publicUser(user) {
  return { id: user.sub, name: user.name, email: user.email, picture: user.picture };
}
