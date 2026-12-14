# The site on Railway

The site is the only thing on Railway. The backend (API, workers, scheduler,
RabbitMQ) runs on the Dokploy VPS in Brazil, and the database is Supabase
(dev/QA project `gllbvpxudusuluygmwvp` for now). This page is the service
definition and the publishing steps for the site only.

## Build and start

| What | Value |
|---|---|
| Builder | Railpack (no Dockerfile in the repository, and none is needed) |
| Node | 22, from `.nvmrc` and `engines` in `package.json` |
| Build | `npm ci && npm run build` |
| Start | `npm start`, which is `next start` |
| Port | `PORT`, provided by Railway; `next start` reads it, so no port is hardcoded |
| Health check | `/api/health`, answering `200` with `{"status":"ok"}` |
| Replicas | 1 |

The health check path is under `/api`, and the language proxy in
`src/proxy.ts` skips everything under `/api`. That is why it answers `200`
directly: a path like `/health` would be redirected to `/en/health` (307) and a
health check that follows redirects would call it a failure. The route does not
call Supabase or the API, so it reports whether the process is up, not whether
the whole product is healthy.

`/api/health` does not exist for people; it is not linked anywhere.

## Variables

Only names are here. Values live in the service, never in the repository.

| Name | Read at | Required | What it is |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | build | yes | Address of the Supabase project |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | build | yes | Publishable key of the same project |
| `NEXT_PUBLIC_SITE_URL` | build | no | Public site address used in canonical links, sitemap and robots; defaults to `https://soren.dev` |
| `AUTH_SECRET` | runtime | yes | Signs the session cookie; generate with `openssl rand -base64 33` |
| `SOREN_API_URL` | runtime | yes for the product screens | Address of the API on the Dokploy VPS, no trailing slash. Example: `https://api.example.com`, which is only an example |
| `SOREN_VAPID_PUBLIC_KEY` | runtime | no | Public push key; without it the screen asks the API |
| `AUTH_URL` | runtime | no | Public address of the site; NextAuth has `trustHost` on, so it is optional |
| `GIT_GITHUB_CLIENT_ID` | runtime | no | The Repositories tab, GitHub App |
| `GIT_GITHUB_CLIENT_SECRET` | runtime | no | Same |
| `GIT_GITHUB_APP_SLUG` | runtime | no | Same; without it GitHub shows as unavailable |
| `GIT_GITLAB_CLIENT_ID` | runtime | no | The Repositories tab, GitLab |
| `GIT_GITLAB_CLIENT_SECRET` | runtime | no | Same |
| `GIT_BITBUCKET_CLIENT_ID` | runtime | no | The Repositories tab, Bitbucket |
| `GIT_BITBUCKET_CLIENT_SECRET` | runtime | no | Same |

Railway also sets `PORT` and `NODE_ENV`; nothing to add.

**Read at build time matters.** The two `NEXT_PUBLIC_*` values are written into
the browser bundle during `npm run build`. Changing either of them needs a new
deployment, not a restart. The others are read when a request arrives, so
changing them and redeploying is enough; `AUTH_SECRET` invalidates every session
when it changes, which is the point of it.

## Publishing, step by step

Nothing here is done by the repository: this is the member's runbook.

1. In the Railway project `Soren`, create a service from the GitHub repository
   `Soren-Team/site`, branch `main` (or the branch being tested). Leave the root
   directory empty: the site is the whole repository.
2. Add the variables of the table above. At minimum:
   `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`,
   `AUTH_SECRET`, and `SOREN_API_URL` once the API has an address.
3. In the service settings, set the health check path to `/api/health`, and the
   restart policy to on failure. Build and start commands come from
   `.railway/railway.ts` when the CLI is used; when the service is created in
   the dashboard, the detected Next.js build and `npm start` do the same job.
4. Generate the domain, or attach the real one.
5. Deploy, then open `https://<domain>/api/health`: it must answer `200` with
   `{"status":"ok"}`. If it answers `307`, the health check path is wrong.
6. In Supabase, Authentication → URL Configuration, add
   `https://<domain>/**` to Redirect URLs. Without it, the e-mail confirmation
   and the password recovery come back to the wrong place.

Do not put the API on Railway: it runs on the Dokploy VPS, and the site reaches
it with `SOREN_API_URL`.

## The configuration file

`.railway/railway.ts` describes the service with the Railway Infrastructure as
Code SDK, which the CLI evaluates:

```sh
npm install            # the `railway` package is a dev dependency
railway login
railway link           # the project `Soren`
railway config plan    # reads only; nothing changes
```

`railway config apply` changes the service, so plan first and read the diff. The
file exports `partial = "site"`, which scopes it to the site service of this
repository. **Do not apply it in an environment that still holds the nine
legacy backend services**: the file does not declare them, and apply removes
what it does not declare. The site goes in its own environment, and the old
services leave Railway when the backend is on Dokploy.

Railway's older per-service format (`railway.json` / `railway.toml`) is
deprecated and cannot be adopted by a new service, so it is not used here.

## What the member has to provide

| What | Where it comes from |
|---|---|
| The API address on the Dokploy VPS | After the API is published; until then `SOREN_API_URL` can be empty and the product screens say the service did not answer |
| The Supabase address and publishable key | Supabase panel of the dev/QA project, Settings → API |
| `AUTH_SECRET` | Generated by the member, or `openssl rand -base64 33` |
| The site domain | Railway, or the DNS of the registered domain |
| The git app credentials | Only if the Repositories tab is wanted now |

## Rollback

A deployment that fails the health check never takes traffic: Railway keeps the
previous one. To go back on purpose, redeploy the previous deployment from the
service's Deployments page. Changing a variable and redeploying is the fastest
fix for a wrong value, except for the two `NEXT_PUBLIC_*` ones, which need the
build again (a redeploy does both).
