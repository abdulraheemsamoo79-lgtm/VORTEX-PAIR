# ABDULRAHEEM MD — Pairing Portal

Central pairing portal:

- **Pair page (`index.html`)** — server list, live users + limit per server,
  enter a WhatsApp number with country code to get a pairing code
  (the code is created by the bot server; the portal only proxies:
  `/api/proxy` → bot `/active` + `/api/code`).
- **Admin panel (`/admin`)** — add / edit / delete servers
  (name, bot URL, user limit). The user limit lives only here in the
  portal, not in the bot code.

## Storage

The server list is stored in the owner's MongoDB
(collection `portal_servers`), connected through the `MONGODB_URI`
environment variable. Until it is set, the portal reads the bundled
`data/servers.json` and admin saves return a clear setup error.

## Deploy (Vercel)

1. Import this repo on Vercel.
2. Project → Settings → Environment Variables:
   - `MONGODB_URI` — MongoDB connection link (same database as the bot)
   - `ADMIN_USER` — admin username
   - `ADMIN_PASS` — admin password
3. Redeploy, then log in at `/admin` and set the server URL + limit.

No secret is stored in this repo.

## Bot side

Each bot server exposes:

- `GET /active` → `{ active, count, server, serverId }`
- `GET /api/code?number=<number>` → `{ success, code }`
