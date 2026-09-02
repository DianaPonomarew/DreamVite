# LIA ARMONÍA — Wedding Design Atelier

Static website with serverless email endpoints, deployable to Vercel or Netlify.

## Documentation

| File | Purpose |
|---|---|
| `GIT-UPLOAD.md` | Push to GitHub and connect to Vercel — step by step |
| `VERCEL-EMAIL-SETUP.md` | Email delivery, environment variables, and the "Not secure" / HTTPS checklist |
| `docs/PUBLIC_LAUNCH_CHECKLIST.md` | Pre-launch route and form checklist |

## Structure

```
index.html …                 Public pages
styles.css                   Single stylesheet (cache-busted via ?v=)
app.js                       Site behaviour incl. the private concierge flow
api/                         Vercel serverless functions
netlify/functions/           Netlify equivalents (same logic)
assets/                      Images and video (~32 MB)
vercel.json / netlify.toml   Headers, redirects, HSTS
robots.txt / sitemap.xml     Search indexing
404.html                     Not-found page
```

## Private Design Concierge

`wedding-design.html` runs a 13-question, 4-chapter intake. On submit it POSTs
to `/api/private-design-consultation`, which emails the complete answers to
`atelier@liaarmonia.com` (reply-to set to the client), sends the client a
confirmation email, and opens an on-page thank-you modal.

Requires `RESEND_API_KEY`, `PRIVATE_INQUIRY_TO` and `RESEND_FROM` as environment
variables, plus a verified sending domain in Resend. See `VERCEL-EMAIL-SETUP.md`.

## Local preview

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>. The `/api` endpoint does not run under a plain
static server — use `vercel dev` (or `netlify dev`) to test the form end to end.

## Asset versioning

Every page loads `styles.css?v=20260902` and `app.js?v=20260902`. When you change
either file, bump that string across all HTML files in the same commit, otherwise
returning visitors keep the cached old version.

## Direction

Not a shop, package menu or planner funnel. Scope, timing and deliverables are
handled privately after fit is clear.

Instagram: <https://www.instagram.com/lia_armonia/>
