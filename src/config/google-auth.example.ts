// Google OAuth Configuration Template
// Copy this file to google-auth.ts and fill in your actual credentials

export const GOOGLE_AUTH_CONFIG = {
  clientId: 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com',
  clientSecret: 'YOUR_GOOGLE_CLIENT_SECRET',
  redirectUri: window.location.origin,
  scopes: ['openid', 'profile', 'email']
};

// Instructions:
// 1. Copy this file to google-auth.ts
// 2. Replace YOUR_GOOGLE_CLIENT_ID and YOUR_GOOGLE_CLIENT_SECRET with your actual values
// 3. The google-auth.ts file is gitignored and won't be committed to version control
