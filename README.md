# Sub-Store on Railway

A ready-to-deploy [Sub-Store](https://github.com/sub-store-org/Sub-Store) backend
bundled with its frontend. Everything is prebuilt — no compile step, no
`node_modules`, one file and a static directory.

[![Deploy on Railway](https://railway.com/button.svg)](https://railway.com/deploy/B6mO5l)

## What is in here

| Path | What it is |
| --- | --- |
| `sub-store.bundle.js` | The backend, with every dependency compiled in |
| `frontend/` | The prebuilt web UI |
| `server.js` | Fills in the fixed configuration, then starts the backend |
| `railway.json` | Start command, health check, restart policy |

## Deploying

### With the template button

Click it, sign in, deploy. The variables, the volume and the public domain are
all preconfigured, and the secret prefix is generated for you. Skip to
[First run](#first-run) — but read [Security](#security) before you share any
subscription link.

### By hand

1. **New Project → Deploy from GitHub repo**, pick this repository.
2. **Variables** — add exactly one:

   ```
   SUB_STORE_FRONTEND_BACKEND_PATH=/<32 random hex characters>
   ```

   Generate the value with:

   ```bash
   node -e "console.log('/'+require('crypto').randomBytes(16).toString('hex'))"
   ```

   This prefix is the only thing protecting the backend — see
   [Security](#security). The service refuses to start without it.

3. **Volume** — attach one at mount path `/app/data`. Without it every redeploy
   wipes your subscriptions.
4. **Settings → Networking → Generate Domain**, port `3001`.

## First run

1. Open `https://<your-domain>/` — the web UI is served from the root.
2. Go to Settings → Sync, paste a GitHub token that has only the `gist` scope,
   and click upload once. Do this *before* adding subscriptions: the volume
   protects you from restarts, the gist protects you from losing the project.
3. Add your subscriptions.

Subscription URLs carry the prefix:

```
https://<your-domain>/<your-prefix>/download/<name>?target=Surge
```

Swap `target` for `Loon`, `QX`, `Clash`, `sing-box`, and so on. Requests to
`/download/...` without the prefix return 404 by design.

To check the backend alone: `https://<your-domain>/<your-prefix>/api/utils/env`
should return JSON.

## Security

Sub-Store has **no authentication**. The secret prefix is the entire access
control story — whoever knows it can read every subscription stored here and
change any of them. So:

- Use at least 16 random characters. `/sub`, `/shss`, `/api` and similar get
  found by scanners. `server.js` warns on startup if the prefix is too short.
- Keep the prefix in Railway's variables. Never commit it.
- The same goes for the gist token.

CORS defaults to `*`, which lets any website reach the backend through a
visitor's browser. That only matters to someone who already knows the prefix, so
a long prefix comes first — but you can narrow it with
`SUB_STORE_CORS_ALLOWED_ORIGINS` once you know your domain.

## Overriding the defaults

`server.js` only fills in values that are not already set, so anything you add
in Railway's variables wins. The defaults it supplies:

| Variable | Default |
| --- | --- |
| `SUB_STORE_BACKEND_API_HOST` | `0.0.0.0` |
| `SUB_STORE_BACKEND_API_PORT` | `3001` |
| `SUB_STORE_DATA_BASE_PATH` | `<app>/data` |
| `SUB_STORE_FRONTEND_PATH` | `<app>/frontend` |
| `SUB_STORE_BACKEND_MERGE` | `true` |
| `SUB_STORE_BACKEND_SYNC_CRON` | `0 */6 * * *` |
| `SUB_STORE_BACKEND_UPLOAD_CRON` | `0 */2 * * *` |

If the deploy logs end with `listening on 0.0.0.0:3001` but the domain returns
502, the domain is pointed at a different port. Match them in Settings →
Networking. Note that Railway injects `PORT=8080`, which `server.js` ignores on
purpose — the port comes from `SUB_STORE_BACKEND_API_PORT` alone.

## Updating

Rebuild the bundle from upstream and replace the two artifacts:

```bash
git clone https://github.com/sub-store-org/Sub-Store.git
cd Sub-Store/backend && pnpm install && pnpm bundle:esbuild
cp dist/sub-store.bundle.js /path/to/this/repo/sub-store.bundle.js
```

For the frontend, download `dist.zip` from the
[Sub-Store-Front-End releases](https://github.com/sub-store-org/Sub-Store-Front-End/releases)
and unpack it over `frontend/`.

Commit and push; Railway redeploys on its own. The volume is untouched.

## License

The bundled Sub-Store code is GPL-3.0, as is upstream.
