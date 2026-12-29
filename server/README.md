# Server environment settings

The server loads a `.env` file from the server working directory. In production, deploy the equivalent settings in `build/.env`.

## Required

```dotenv
DB_HOST=localhost
DB_PORT=3306
DB_USER=your_database_user
DB_PASSWORD=your_database_password
DB_DATABASE=your_database_name

OAUTH_STATE_SECRET=replace_with_a_random_secret
JWT_SECRET=replace_with_a_random_secret
```

- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_DATABASE` configure MySQL.
- `OAUTH_STATE_SECRET` signs and validates OAuth state for Calendar and Webex callbacks. Generate it with `openssl rand -hex 32`. Use the same value across all server instances and do not change it while OAuth authorization flows are active.
- `JWT_SECRET` signs and verifies login tokens. Generate it with `openssl rand -hex 32` and use the same value across every server instance. Changing it invalidates existing sessions.

## Application integrations

```dotenv
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
WEBEX_CLIENT_ID=your_webex_client_id
WEBEX_CLIENT_SECRET=your_webex_client_secret
```

These values are required for Google Calendar and Webex integration. Missing settings are reported during service initialization.

## Optional

```dotenv
PORT=8080
CORS_ALLOWED_ORIGINS=https://802tools.org,https://test.802tools.org
NODE_ENV=production
https_proxy=http://proxy.example:8080
```

- `PORT` defaults to `8080`.
- `CORS_ALLOWED_ORIGINS` is a comma-separated list of allowed browser origins. Development also permits `localhost` and `127.0.0.1` origins.
- `NODE_ENV=development` enables request logging and development OAuth state fallback. Production should use `production` and provide `OAUTH_STATE_SECRET`.
- `https_proxy` is passed to the email service's HTTP proxy agent. Undici also supports standard proxy environment variables such as `HTTP_PROXY` and `HTTPS_PROXY`.

## Setup

```bash
cp .env.example .env
```

Replace placeholder values before starting the server. Never commit a `.env` file containing real credentials.
