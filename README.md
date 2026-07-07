# Team Ritual Audit

A modern web application for monitoring and improving design team process health through data-driven insights.

## Features

- **Google Authentication**: Secure user sign-in with Google OAuth 2.0
- **Persistent Storage**: User data automatically saved to Cloudflare R2 storage
- **Team Audits**: Create and manage team ritual health assessments
- **Scoring System**: Weighted scoring across 4 key pillars:
  - Weekly Rhythm (25%)
  - Decision Making (30%)
  - Handoff Quality (25%)
  - Adaptability (20%)
- **Export Options**: PDF and CSV export functionality
- **Account Management**: Complete account deletion with data cleanup
- **Cross-Device Sync**: Access your data from any device
- **Quarterly Trend Tracking**: Re-audit the same team each quarter to build a Q1–Q4 trend line
- **Light/Dark Theme**: Manual toggle in the header, persisted per-browser

## Tracking a team quarter-to-quarter

To see a team's trend over time, don't create a new team each quarter — click **Edit** on the *same* team and resubmit the audit. Each submission is saved as that quarter's snapshot (based on today's date), so earlier quarters stay visible in the Quarterly History columns instead of being overwritten.

## Tech Stack

- **Frontend**: React 19 + TypeScript + Vite
- **Backend**: Cloudflare Workers
- **Storage**: Cloudflare R2 (JSON files)
- **Authentication**: Google Identity Services
- **Design System**: [Keel](https://github.com/czhengjuarez/Keel) (`@ops-forward/keel`) + Tailwind CSS
- **Icons**: Lucide React

## Architecture

- **Client-Side**: React SPA with automatic data persistence
- **API**: RESTful endpoints (`/api/user-data`) with CORS support
- **Storage**: One JSON file per user in R2 bucket
- **Authentication**: Google OAuth with JWT token parsing

## Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Deploy to Cloudflare Workers
wrangler deploy
```

## Configuration

1. **Google OAuth Setup**:
   - Create Google Cloud Project
   - Configure OAuth 2.0 credentials
   - Copy `src/config/google-auth.example.ts` to `src/config/google-auth.ts`
   - Add your client ID and secret

2. **Cloudflare Setup**:
   - Create R2 bucket: `wrangler r2 bucket create team-ritual-audit-data`
   - Deploy: `wrangler deploy`

## Live Demo

 🚀 **Production**: https://team-ritual-audit.coscient.workers.dev

## Data Structure

```json
{
  "userId": "google_user_id",
  "teams": [
    {
      "id": "...",
      "name": "Design Systems",
      "lastAudit": "2025-01-15",
      "lastEdit": "2026-07-06",
      "data": { "teamName": "Design Systems", "...": "current/latest audit snapshot" },
      "history": [
        { "quarter": 1, "year": 2025, "date": "2025-01-15", "data": { "...": "Q1 2025 snapshot" } },
        { "quarter": 3, "year": 2026, "date": "2026-07-06", "data": { "...": "Q3 2026 snapshot" } }
      ]
    }
  ],
  "customWeights": {
    "weeklyRhythm": 25,
    "decisionMaking": 30,
    "handoffQuality": 25,
    "adaptability": 20
  },
  "lastUpdated": "2025-01-17T..."
}
```

## License

MIT

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
