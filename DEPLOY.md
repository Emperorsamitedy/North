# Deploying NORTH to Vercel

NORTH is static files plus one serverless function. There is no build step.

## What the sign-in does and does not do

The gate decides **who can open your deployment**. It is not encryption.

- Your records live in `localStorage`, in whichever browser you signed in from. Signing in on your laptop and then on your phone gives you **two separate, empty workspaces** — the login does not sync anything.
- Anyone already using your browser profile can read that data without signing in.
- Use **Export backup** to move a workspace between devices.

Running NORTH from `localhost`, `127.0.0.1`, a `.localhost`/`.test` name, or a `file://` path skips the gate entirely, so offline use on your own machine keeps working.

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

## 4. Set the environment variables

In **Vercel → your project → Settings → Environment Variables**, add these for *Production*, *Preview*, and *Development*:

| Name | Required | Value |
| --- | --- | --- |
| `NORTH_ALLOWED_EMAILS` | yes | The address allowed to sign in. Comma-separate if you want more than one. |
| `NORTH_AUTH_SECRET` | yes | A long random string. Generate with `openssl rand -hex 32`. |
| `RESEND_API_KEY` | yes | Your Resend API key. |
| `NORTH_MAIL_FROM` | no | A verified sender, e.g. `NORTH <north@yourdomain.com>`. Defaults to `NORTH <onboarding@resend.dev>`. |

Keep `NORTH_AUTH_SECRET` out of the repository. Changing it signs out every device immediately, which is the fastest way to revoke access.

Redeploy after adding them — environment variables are only picked up by a new deployment.

## 5. Sign in

Open the deployment, enter your address, and use the six-digit code. A code is good for about ten minutes, and a session lasts 30 days per browser.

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
| Signed in, but the workspace is empty | Expected. Records are per browser. Export a backup on the old device and import it here. |
