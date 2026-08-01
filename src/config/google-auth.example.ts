// Google OAuth Configuration Template
// Copy this file to google-auth.ts and fill in your client ID.
//
// NOTE: this file is bundled into the browser. The OAuth *client ID* is public
// by design and safe here. Never put a client secret in this file — anything
// in this config ships to every visitor. The Worker verifies sign-ins
// server-side using GOOGLE_CLIENT_ID from its own environment
// (see .dev.vars.example).

export const GOOGLE_AUTH_CONFIG = {
  clientId: 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com',
  redirectUri: window.location.origin,
  scopes: ['openid', 'profile', 'email']
};

// Instructions:
// 1. Copy this file to google-auth.ts
// 2. Replace YOUR_GOOGLE_CLIENT_ID with your actual client ID
// 3. Set the same client ID for the Worker (see .dev.vars.example / README)
// 4. The google-auth.ts file is gitignored and won't be committed to version control
