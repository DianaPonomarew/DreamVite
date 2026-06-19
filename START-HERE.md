# Start Here

## What this folder contains

This is the complete source for the wedding invitation builder:

- six invitation designs
- three curated color palettes per design
- optional couple and venue photos
- English, German, Spanish and Russian
- Google Maps and Apple Maps links
- guest replies and downloadable guest lists
- ZIP export
- Lemon Squeezy checkout
- automatic Netlify publishing after verified payment

## Important: drag-and-drop versus the full product

### Quick preview

You can drag the `netlify-preview-drop` folder onto Netlify Drop. This publishes the visual builder so you can test it online.

The secure **Pay and publish** automation is not active in a plain drag-and-drop preview because it needs server functions, installed dependencies and secret environment variables.

### Full working product

For checkout and automatic publishing:

1. Create a private GitHub repository.
2. Upload the contents of `wedding-invitation-builder-full`.
3. In Netlify choose **Add new project > Import an existing project**.
4. Connect the GitHub repository.
5. Deploy with the included `netlify.toml`.
6. Add the environment variables listed in `SELLER-SETUP.md`.

## Domain

After the full builder is deployed:

1. Open the builder site in Netlify.
2. Go to **Domain management**.
3. Choose **Add a domain**.
4. Buy a new domain through Netlify or connect one bought elsewhere.
5. Use a brand domain such as `yourbrand.com`.

The builder can then live at `yourbrand.com`, while customer invitations receive their own Netlify links.

## Payment recommendation

The included implementation uses Lemon Squeezy because it can act as merchant of record and trigger publishing through a verified webhook.

Do not place PayPal passwords, Netlify tokens or Lemon Squeezy keys inside public HTML or `builder-config.js`.

If PayPal is mandatory, use a PayPal Business account and replace the Lemon Squeezy checkout functions with PayPal Orders and webhook verification. That is a separate backend integration.
