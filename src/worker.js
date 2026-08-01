import { getUser, handleAuthRoutes } from './auth/index.js';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // Handle API routes for user data
    if (url.pathname.startsWith('/api/')) {
      return handleApiRequest(request, env);
    }

    // Handle static assets
    if (url.pathname.startsWith('/assets/')) {
      return env.ASSETS.fetch(request);
    }

    // Handle favicon
    if (url.pathname === '/favicon.svg') {
      return env.ASSETS.fetch(request);
    }

    // For all other routes, serve the index.html (SPA routing)
    const indexRequest = new Request(new URL('/index.html', request.url), request);
    return env.ASSETS.fetch(indexRequest);
  },
};

/**
 * The SPA and the API are served from the same Worker, so the only origin we
 * ever need to allow is our own. A wildcard is not an option now that requests
 * carry a session cookie: browsers reject `Access-Control-Allow-Origin: *` on
 * credentialed requests, and it would invite any site to call this API.
 */
function buildCorsHeaders(request) {
  const origin = request.headers.get('Origin');
  const headers = {
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Credentials': 'true',
    Vary: 'Origin',
  };

  if (origin && origin === new URL(request.url).origin) {
    headers['Access-Control-Allow-Origin'] = origin;
  }
  return headers;
}

function jsonResponse(body, status, corsHeaders) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

async function handleApiRequest(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;
  const corsHeaders = buildCorsHeaders(request);

  // Handle preflight requests
  if (request.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authResponse = await handleAuthRoutes(request, env, corsHeaders);
    if (authResponse) return authResponse;

    // Every data route below operates on the signed-in user's own record.
    // The user id comes from the verified session — never from the request.
    const user = await getUser(request, env);
    if (!user) {
      return jsonResponse({ error: 'Not signed in' }, 401, corsHeaders);
    }

    if (path === '/api/user-data' && request.method === 'GET') {
      return getUserData(user.sub, env, corsHeaders);
    }

    if (path === '/api/user-data' && request.method === 'POST') {
      return saveUserData(user.sub, request, env, corsHeaders);
    }

    if (path === '/api/user-data' && request.method === 'DELETE') {
      return deleteUserData(user.sub, env, corsHeaders);
    }

    return jsonResponse({ error: 'Not Found' }, 404, corsHeaders);
  } catch (error) {
    console.error('API Error:', error);
    return jsonResponse({ error: 'Internal Server Error' }, 500, corsHeaders);
  }
}

async function getUserData(userId, env, corsHeaders) {
  try {
    const key = `user-data/${userId}.json`;
    const object = await env.USER_DATA.get(key);

    if (!object) {
      // Return empty data structure for new users
      const emptyData = {
        userId,
        teams: [],
        customWeights: {
          weeklyRhythm: 25,
          decisionMaking: 30,
          handoffQuality: 25,
          adaptability: 20
        },
        lastUpdated: new Date().toISOString()
      };

      return new Response(JSON.stringify(emptyData), {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json'
        }
      });
    }

    const userData = await object.text();
    return new Response(userData, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json'
      }
    });
  } catch (error) {
    console.error('Error fetching user data:', error);
    return jsonResponse({ error: 'Error fetching user data' }, 500, corsHeaders);
  }
}

async function saveUserData(userId, request, env, corsHeaders) {
  try {
    const userData = await request.json();

    // Whatever userId the client sent is ignored: a request can only ever
    // write to the session's own record.
    userData.userId = userId;
    userData.lastUpdated = new Date().toISOString();

    const key = `user-data/${userId}.json`;
    await env.USER_DATA.put(key, JSON.stringify(userData, null, 2));

    return new Response(JSON.stringify({ success: true }), {
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json'
      }
    });
  } catch (error) {
    console.error('Error saving user data:', error);
    return jsonResponse({ error: 'Error saving user data' }, 500, corsHeaders);
  }
}

async function deleteUserData(userId, env, corsHeaders) {
  try {
    const key = `user-data/${userId}.json`;
    await env.USER_DATA.delete(key);

    return new Response(JSON.stringify({ success: true }), {
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json'
      }
    });
  } catch (error) {
    console.error('Error deleting user data:', error);
    return jsonResponse({ error: 'Error deleting user data' }, 500, corsHeaders);
  }
}
