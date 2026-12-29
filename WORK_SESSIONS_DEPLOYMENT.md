# Work Sessions module — frontend deployment guide

Branch: `feature/work-sessions` (repo `RnD-Experts-Team/task-system`).

Adds the **Work Sessions** pages (My Day, History, All Sessions, Reports, Monthly Ratings) to the new React frontend. Deploy the backend (`TasksSystem`, see its `WORK_SESSIONS_DEPLOYMENT.md`) **first** — the pages call `/api/work-sessions/*` routes and rely on the five new permissions.

---

## 1. What changed

Existing files touched (3):

| File | Change |
|---|---|
| `src/App.tsx` | 5 lazy imports + 6 routes under `/work-sessions/*` |
| `src/components/app-sidebar.tsx` | new collapsible group **Work Sessions** with permission-based filtering |
| `src/hooks/useBreadcrumbs.ts` | labels for the new routes |

New: everything under `src/app/work-sessions/` (types, service, stores, hooks, components, pages).

No new npm packages — `package.json` / lock files are unchanged. Everything used (`@dnd-kit`, `recharts`, `date-fns`, `laravel-echo`, `pusher-js`, shadcn components) was already a dependency.

## 2. Routes and who sees them

| Route | Access |
|---|---|
| `/work-sessions/my-day`, `/work-sessions/history` | any logged-in user |
| `/work-sessions/admin/sessions` | `admin` role or `view all work sessions` |
| `/work-sessions/admin/reports` | `admin` role or `view work session reports` (Download button also needs `export work session reports`; project filter needs `view projects`) |
| `/work-sessions/admin/ratings` | `admin` role or `rate work sessions` (export button also needs `export work session reports`) |

The sidebar hides entries the user cannot access; direct URLs redirect to the dashboard.

## 3. Environment variables (build-time)

Vite bakes `VITE_*` values into the bundle at **build** time. Create `.env.production` (or `.env`) next to `package.json` before building; `.env*` files are git-ignored.

```env
# Base URL of the Laravel API, including /api
VITE_API_URL=https://api.example.com/api

# Public websocket endpoint of the Reverb server (see backend guide §6)
VITE_REVERB_APP_KEY=<same value as REVERB_APP_KEY in the backend .env>
VITE_REVERB_HOST=ws.example.com      # or the API host if you expose the port directly
VITE_REVERB_PORT=443                 # 443 when proxied behind TLS; 6001 for the raw docker port
VITE_REVERB_SCHEME=https             # https => wss://, http => ws://
```

Rules:
- **These must be set before `npm run build`.** A build without them was deployed once and every browser tried `wss://localhost/app/...`, which can never connect. The client now falls back to the API host instead of `localhost`, but an explicit `VITE_REVERB_HOST` is still the only reliable setting.
- `VITE_REVERB_APP_KEY` must match the backend's `REVERB_APP_KEY`, otherwise the badge shows "Offline" and nothing updates in real time (the pages still work — use **Refresh**).
- An `https://` site cannot open `ws://` (mixed content) — use `https` + a TLS-terminating proxy for Reverb.
- The API must allow the frontend origin (Laravel's default CORS is `*` for `api/*`; nothing to change unless you have restricted it).

## 4. Build and publish

Node 20+ (built with Node 24).

```bash
git fetch origin && git checkout feature/work-sessions && git pull
npm ci
npm run lint          # pre-existing warnings in unrelated files are expected; the module is clean
npm run build         # runs tsc -b + vite build → dist/
```

Upload `dist/` to the static host. It is a single-page app: every unknown path must fall back to `index.html`.

```nginx
server {
    listen 443 ssl;
    server_name app.example.com;
    root /var/www/task-system/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /assets/ {
        add_header Cache-Control "public, max-age=31536000, immutable";
    }
}
```

If you change any `VITE_*` value later, **rebuild** — editing the env file on the server has no effect on an existing `dist/`.

## 5. Verify after deploy

1. Log in as an employee: sidebar shows **Work Sessions → My Day, History** only.
2. My Day → **Start my day** → add an item (optionally link an assigned task) → drag to reorder → **End of day review** → set outcomes → **Confirm day** → page becomes read-only.
3. Log in as an admin: sidebar also shows **All Sessions, Reports, Monthly Ratings**.
4. All Sessions: badge shows **Live** (green). If it shows **Offline**, real-time is not reaching the browser — check `VITE_REVERB_*` and the websocket proxy (devtools → Network → WS). The table and Refresh still work.
5. Reports (needs the back-end `main` that includes `GET /reports/export-csv`): the current month loads by itself → **People** shows Needs attention and everyone by name; click a name → the pop-up lists each day, item and reason; **Unfinished work** filters by result, priority and project; **Download** saves the items CSV (a pop-up asks which users, then **Apply**) and the people summary CSV. Open a CSV in Excel and check that Arabic text is readable.
6. Monthly Ratings: save a score → refresh → it persists; **Average** tab returns per-user and overall averages, and its **Export PDF** button downloads a `.zip`.
7. Browser console has no errors on these pages.

## 6. Rollback

Redeploy the previous `dist/` build (or check out the previous branch/tag and rebuild). No data lives in the frontend.

## 7. Notes

- Dates: the API sends `work_date` as `YYYY-MM-DD` in the company timezone and timestamps as ISO-8601 UTC; the UI formats timestamps in the viewer's local timezone.
- The Reverb channel `work-sessions.admin` is public (same as the existing `clocking.manager`); payloads contain only user names, dates, statuses and counts.
- The admin user picker uses `GET /work-sessions/admin/users` (all users), not the paginated `/users` endpoint.

## 8. Fixes included after the first live check

- **Permission denial no longer shows a 404.** `ProtectedRoute` redirected to `/dashboard`, which is not a route (the dashboard is the index route `/`), so every denied route fell through to the catch-all 404 page. It now redirects to `/`.
- **The three admin routes accept the `admin` role** (`role="admin"` alongside the permission), matching the sidebar, so an admin is never shown a menu entry that then rejects them.
- **Websocket defaults hardened**: host falls back to the API host rather than `localhost`, and the scheme follows the page protocol, so an https page never attempts plain `ws://`.
- **The live badge reports "Offline"** after 8s without a subscription instead of saying "Connecting…" forever.

