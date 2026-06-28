# Wedding Invitation Builder - Seller Setup

The customer flow is:

1. Customize the invitation for free.
2. Choose **EUR 29** or **USD 29** and click publish.
3. Complete Lemon Squeezy checkout.
4. The verified webhook publishes the generated ZIP through your Netlify account.
5. The customer receives the finished website link.

## Deploy the builder

Create a new Netlify site from this whole folder. Netlify installs the dependency from `package.json` and deploys the functions automatically.

## Required environment variables

Add these in the builder site's Netlify environment settings:

- `LEMON_SQUEEZY_API_KEY`
- `LEMON_SQUEEZY_STORE_ID`
- `LEMON_SQUEEZY_VARIANT_ID_EUR`
- `LEMON_SQUEEZY_VARIANT_ID_USD`
- `LEMON_SQUEEZY_WEBHOOK_SECRET`
- `INVITATION_NETLIFY_TOKEN`

Use a Netlify personal access token from your own seller account for `INVITATION_NETLIFY_TOKEN`. Never put that token in `builder-config.js` or public HTML.

## Lemon Squeezy product

Create one product called something like **Published Wedding Invitation Website**.

Create two one-time variants:

- **EUR 29**
- **USD 29**

Copy both variant IDs into the matching Netlify environment variables.

This positions the product above a downloadable Canva/HTML template but below premium bespoke wedding-website services. After reviews and proven demand, test EUR 39.

Keep the customer promise simple:

> Design your invitation, pay once, and receive a personal website link ready to share.

Copy its store ID and variant ID into the environment variables.

Create a webhook pointing to:

`https://YOUR-BUILDER.netlify.app/.netlify/functions/lemon-webhook`

Subscribe it to `order_created` and use the same signing secret as `LEMON_SQUEEZY_WEBHOOK_SECRET`.

## Customer websites and RSVPs

Each payment creates a separate Netlify website. Its RSVP form appears in that site's **Forms** section. DreamVite also gives the customer a private guest-list link after publishing, including attendance totals, confirmed seats and CSV download.

The customer does not need a Netlify account and never sees your Netlify token. Ask customers to bookmark their private guest-list link and never share it with guests.

Use customer-friendly wording:

- A simple guest list showing who is coming
- See every guest's answer and number of seats
- Download your guest list whenever you need it

## Before selling

- Replace the default images with licensed neutral demo photography.
- Add your legal pages, privacy policy, refund policy, terms and business details.
- Test one real low-price checkout end to end.
- Confirm the webhook publishes a site and its RSVP form is detected.
- Submit one test reply and confirm it appears in the customer's private guest list and CSV.
- Decide what happens after the included 12 months of hosting.
