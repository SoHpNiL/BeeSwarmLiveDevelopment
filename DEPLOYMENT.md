# Deployment & Setup Guide

**Live Demo Preview:** [bee-swarm-live-development.vercel.app](https://bee-swarm-live-development.vercel.app/)

*Domain may change*

---

## 1. Install

```bash
npm install
```

## 2. Environment Variables

Create a `.env.local` file in the root directory and define the following variables:

```env
AUTH_SECRET=your_auth_secret
MONGODB_URI=your_mongodb_connection_string
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

| Variable | Where to get it |
|---|---|
| `AUTH_SECRET` | Run `npx auth secret`, or any long random string |
| `MONGODB_URI` | Your MongoDB Atlas cluster → Connect → Drivers |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google Cloud Console (see step 3) |

> Don't set `AUTH_URL` or `AUTH_REDIRECT_PROXY_URL` for local development. Auth.js works out the URL from the request.

## 3. Google OAuth Setup

1. Go to **Google Cloud Console → APIs & Services → Credentials**.
2. Create an **OAuth client ID** with the application type **Web application**.
3. Under **Authorized redirect URIs**, add (exactly, with no trailing slash):
   ```
   http://localhost:3000/api/auth/callback/google
   https://bee-swarm-live-development.vercel.app/api/auth/callback/google
   ```
4. Copy the client ID and secret into `.env.local`.


## 4. Run

Option 1: Development Mode
```bash
npm run dev
```

Option 2: Production Mode
```bash
npm run build
npm run start
```

