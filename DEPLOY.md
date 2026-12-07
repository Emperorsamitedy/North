# Deploying NORTH to Vercel

NORTH is static files plus one serverless function. There is no build step.

## How the account works

Sign in with the same address on your laptop and your phone and you get **one workspace on both**. Records are stored in the browser *and* in a small store behind the deployment; every change is pushed, and each device pulls on load, on focus, and whenever you ask it to.

Edits made on two devices are **merged**, not overwritten. If your phone was offline while you added something on the laptop, both survive. The only case where one copy wins is editing the *same record* on both devices before either syncs — there the device doing the merge keeps its version and tells you it merged.

What signing in does **not** do:

- It is not encryption. Anyone already using your browser profile can read the local copy without signing in.
- Deletions sync too. Deleting a task on your phone deletes it on your laptop.

Running NORTH from `localhost`, `127.0.0.1`, a `.localhost`/`.test` name, or a `file://` path skips sign-in **and sync** — it is a private, offline workspace on that machine only. To have one account across devices, open the deployed web address on each of them rather than `Run NORTH.bat`.

## 1. Push the repo

```bash
git push
```

## 2. Import it on Vercel

1. <https://vercel.com/new> → import the `North` repository.
2. Framework preset: **Other**. Leave the build command and output directory empty.
3. Deploy.

The first deploy will serve the sign-in screen and report that no sign-in service is configured. That is expected until step 4.

## 3. Get an email sender

The code is delivered through [Resend](https://resend.com), which has a free tier.

1. Create an account and an API key.
2. To send to your own address you can start with their shared sender, `onboarding@resend.dev`.
3. To use your own domain, verify it in Resend and set `NORTH_MAIL_FROM` below.

## 4. Add the sync store

Sync needs somewhere to keep the workspace. NORTH uses Redis over its REST API, which has a free tier.

1. In your Vercel project → **Storage** → **Create** → **Upstash for Redis** (in the Marketplace), and connect it to the project.
2. Vercel sets `KV_REST_API_URL` and `KV_REST_API_TOKEN` for you — NORTH reads those.
3. If you set Upstash up directly instead, set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`; NORTH reads either pair.

Skip this and sign-in still works, but the app will say no sync store is connected and each device keeps its own records.

The whole workspace travels as one document, capped at 900KB. A personal workspace is far below that; if you ever reach it the app says so rather than failing silently.

## 5. Set the environment variables

In **Vercel → your project → Settings → Environment Variables**, add these for *Production*, *Preview*, and *Development*:

| Name | Required | Value |
| --- | --- | --- |
| `NORTH_ALLOWED_EMAILS` | yes | The address allowed to sign in. Comma-separate if you want more than one. |
| `NORTH_AUTH_SECRET` | yes | A long random string. Generate with `openssl rand -hex 32`. |
| `RESEND_API_KEY` | yes | Your Resend API key. |
| `NORTH_MAIL_FROM` | no | A verified sender, e.g. `NORTH <north@yourdomain.com>`. Defaults to `NORTH <onboarding@resend.dev>`. |

Keep `NORTH_AUTH_SECRET` out of the repository. Changing it signs out every device immediately, which is the fastest way to revoke access.

Redeploy after adding them — environment variables are only picked up by a new deployment.

## 6. Sign in

Open the deployment, enter your address, and use the six-digit code. A code is good for about ten minutes, and a session lasts 30 days per browser.

Do the same on your other device with the same address. The second device picks up the first one's workspace — a device that has never been edited adopts the account rather than merging its starter records in.

The circle in the top bar shows sync state: filled when up to date, pulsing while syncing, dim when offline. Click it to sync immediately.

## Running the function locally

`python -m http.server` serves the files but not `/api`, so the sign-in screen cannot work locally — which is why a local address skips it. To exercise the real flow on your machine:

```bash
npm i -g vercel
vercel dev
```

with the same variables in a local `.env` file (already ignored by git).

## Troubleshooting

| What you see | Cause |
| --- | --- |
| "This deployment has no sign-in service" | The `/api/auth` function was not deployed. Check that `api/auth.js` is committed and the framework preset is *Other*. |
| "This deployment has no sign-in configured" | `NORTH_ALLOWED_EMAILS` or `NORTH_AUTH_SECRET` is missing. Add them and redeploy. |
| "The code could not be sent" | `RESEND_API_KEY` is wrong, or the sender address is not verified in Resend. The Vercel function logs show the provider's own error. |
| "That address is not registered" | The address does not match `NORTH_ALLOWED_EMAILS`. |
| The code is rejected | Codes last about ten minutes. Request another. |
| "No sync store is connected" | The Upstash integration is missing. See step 4. |
| The badge sticks on "offline" | The device cannot reach `/api/sync`. Changes are safe locally and will go up when it reconnects. |
| Signed in on a second device and it looks empty | Give it a moment to pull, or click the sync circle. If it had already been edited before signing in, its records are merged in rather than replaced. |
