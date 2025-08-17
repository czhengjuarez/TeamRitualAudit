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

async function handleApiRequest(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;
  
  // CORS headers
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
  
  // Handle preflight requests
  if (request.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }
  
  try {
    if (path === '/api/user-data' && request.method === 'GET') {
      return getUserData(request, env, corsHeaders);
    }
    
    if (path === '/api/user-data' && request.method === 'POST') {
      return saveUserData(request, env, corsHeaders);
    }
    
    if (path === '/api/user-data' && request.method === 'DELETE') {
      return deleteUserData(request, env, corsHeaders);
    }
    
    return new Response('Not Found', { status: 404, headers: corsHeaders });
  } catch (error) {
    console.error('API Error:', error);
    return new Response('Internal Server Error', { 
      status: 500, 
      headers: corsHeaders 
    });
  }
}

async function getUserData(request, env, corsHeaders) {
  const url = new URL(request.url);
  const userId = url.searchParams.get('userId');
  
  if (!userId) {
    return new Response('Missing userId parameter', { 
      status: 400, 
      headers: corsHeaders 
    });
  }
  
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
    return new Response('Error fetching user data', { 
      status: 500, 
      headers: corsHeaders 
    });
  }
}

async function saveUserData(request, env, corsHeaders) {
  try {
    const userData = await request.json();
    
    if (!userData.userId) {
      return new Response('Missing userId in request body', { 
        status: 400, 
        headers: corsHeaders 
      });
    }
    
    // Add timestamp
    userData.lastUpdated = new Date().toISOString();
    
    const key = `user-data/${userData.userId}.json`;
    await env.USER_DATA.put(key, JSON.stringify(userData, null, 2));
    
    return new Response(JSON.stringify({ success: true }), {
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json'
      }
    });
  } catch (error) {
    console.error('Error saving user data:', error);
    return new Response('Error saving user data', { 
      status: 500, 
      headers: corsHeaders 
    });
  }
}

async function deleteUserData(request, env, corsHeaders) {
  const url = new URL(request.url);
  const userId = url.searchParams.get('userId');
  
  if (!userId) {
    return new Response('Missing userId parameter', { 
      status: 400, 
      headers: corsHeaders 
    });
  }
  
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
    return new Response('Error deleting user data', { 
      status: 500, 
      headers: corsHeaders 
    });
  }
}
