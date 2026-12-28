# HRMS

React, FastAPI and Supabase in one repository. The frontend runs on Vercel and forwards /api requests to Render. See [frontend and backend change lists](CHANGES.md).

## Supabase setup

1. Use a separate Supabase project for testing. Back up existing data and review the [schema migration](backend/db/schema.sql) before executing it in the SQL editor. This revokes direct browser access to HR tables. Do not run it against a project shared with other clients without reviewing their access. It stops if employee IDs require a UUID mapping. Review pre-existing Storage policies for broad grants on the private payroll-proofs bucket.
2. Enable email authentication. Register the first administrator, verify their identity and email, and use a trusted Supabase admin operation to set **app_metadata.role** to **admin**. Never trust user_metadata. Sign in again. For example, in the Supabase SQL editor, substitute the exact verified Auth ID:

   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
   where id = 'REPLACE_WITH_VERIFIED_ADMIN_UUID'::uuid and email_confirmed_at is not null;
   ```

3. An administrator can access People without an employee record. For each employee, verify the account owner in Supabase Authentication and link the Auth user UUID in People. Only linked active employees have personal access. Creating a sign-in alone grants no HR access. Set a departed user's status to Inactive, remove any admin role separately, and revoke their sessions.
4. Configure the Supabase Auth site URL and add each exact password recovery URL, e.g. http://localhost:5173/reset-password and https://YOUR-RENDER-HOST/reset-password.
5. Payroll entries, course assignments and leave balances are provisioned by HR in the database. Use test records before entering real employee data. Check the remaining work in [CHANGES.md](CHANGES.md).

## Run locally

Use Python 3.12 and Node 22. Create backend/.env and frontend/.env using their respective .env.example files. Use the same project URL for both. The server key belongs only in backend/.env. Never put it in VITE_* variables, Git or chat.

Backend, from backend/ with a virtual environment activated:

```sh
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Frontend, from frontend/:

```sh
npm ci
npm run dev
```

Open http://localhost:5173. Vite proxies /api to port 8000. For a single process, build the frontend and restart FastAPI, then open http://127.0.0.1:8000.

## Deploy the API on Render and the UI on Vercel

1. Set up Supabase as described above. On the existing Render Python service, connect Har-dik25/hrms on main. Use backend as the root directory, set the build command to `pip install -r requirements.txt`, and the start command to `uvicorn app.main:app --host 0.0.0.0 --port $PORT`. Set SUPABASE_URL and SUPABASE_SERVICE_KEY only on Render, and set the health path to /health.
2. Confirm https://hrms-backend-z496.onrender.com/health returns healthy, /api/ready returns ready (database and employee link column accessible), and /api/session returns 401 without authentication. If the service hostname changes, update [frontend/vercel.json](frontend/vercel.json) before deploying.
3. Connect the same main branch on Vercel. Select frontend as the root directory, Vite as the framework and dist as the output directory. Set VITE_SUPABASE_URL and VITE_SUPABASE_KEY for production using the Supabase project URL and public publishable key. Never use the server key for these variables.
4. Update Supabase Auth's site URL and add https://YOUR-VERCEL-HOST/reset-password to the redirect allowlist. Verify direct page refreshes, session isolation and password recovery. See [Vercel rewrites](https://vercel.com/docs/rewrites).

## Alternative: one Docker service on Render

1. Connect this repo's main branch as a [new Blueprint](https://dashboard.render.com/blueprints/new). Review [render.yaml](render.yaml). It defines one Docker web service with /health for liveness.
2. Enter SUPABASE_URL and VITE_SUPABASE_KEY (public publishable or legacy anon key) for the frontend build. Set SUPABASE_SERVICE_KEY to the private server key for FastAPI. Leave HR_TIMEZONE at Asia/Kolkata or select the company's IANA timezone. The UI displays INR. Rebuild when public settings change.
3. Verify the generated host and add it to Supabase Auth redirects. Test /health, a direct /dashboard reload, login and password recovery. Check permissions with two different employee accounts, an unlinked account and an administrator. Test private proof uploads and a CSV export with non-sensitive data before enabling production use.
4. Retire old deployments separately. The merge preserves Git history, not repository settings.

## Checks

From frontend/: `npm run lint`, `npm test`, `npm run build`, then `npx playwright install chromium` and `npx playwright test` (Windows uses installed Chrome). From backend/: `python -m unittest discover -s tests -v`. Tests use synthetic data and mocked Supabase calls. They do not verify live credentials or a production migration.

Configuration reference: [Render Blueprints](https://render.com/docs/blueprint-spec), [Docker on Render](https://render.com/docs/docker), [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security).
