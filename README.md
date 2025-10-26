## Inbox Insights

Inbox Insights connects to Gmail, fetches your latest emails, and generates AI-powered summaries, priorities, and action items so you can triage your inbox quickly.

### Prerequisites

- Node.js 18+
- Google Cloud project with OAuth credentials (web application)
- OpenAI API key

### Environment Variables

Copy `.env.example` to `.env.local` and fill in the values:

```
NEXT_PUBLIC_APP_URL=http://localhost:3000
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
OPENAI_API_KEY=...
OPENAI_MODEL=gpt-4o-mini
ENCRYPTION_SECRET=32+ character random string
```

`GOOGLE_REDIRECT_URI` is optional; when omitted it defaults to `${APP_URL}/api/auth/google/callback`.

### Local Development

Install dependencies and run the dev server:

```bash
npm install
npm run dev
```

The app runs at [http://localhost:3000](http://localhost:3000).

### Google OAuth Setup

1. Visit [Google Cloud Console](https://console.cloud.google.com/apis/credentials).
2. Create OAuth Client ID (Web application) and add the following redirect URIs:
   - `http://localhost:3000/api/auth/google/callback`
   - `https://agentic-0b01cebb.vercel.app/api/auth/google/callback`
3. Enable the Gmail API.
4. Add scopes `openid`, `https://www.googleapis.com/auth/userinfo.email`, and `https://www.googleapis.com/auth/gmail.readonly` to the OAuth consent screen.

### Key Features

- OAuth flow to securely connect Gmail (read-only scope).
- Automatic access-token refresh handled via encrypted HTTP-only cookies.
- Gmail API integration to pull recent messages and extract plain text content.
- OpenAI-powered summaries with per-email priorities, action items, and an overall digest.
- Responsive dashboard with refresh controls and quick links back to Gmail.

### Deployment

- Set the same environment variables in Vercel.
- Deploy with `vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-0b01cebb`.
