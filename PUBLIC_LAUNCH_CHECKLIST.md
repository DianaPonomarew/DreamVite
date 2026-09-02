# Lia Armonía Public Launch Checklist

Hosting: Vercel, connected to the GitHub repository. Static files only —
no serverless functions, no environment variables.

## Public routes

- `index.html`, `atelier.html`, `designs.html`: live
- `wedding-design.html`: live — private concierge, fee indication, consultation request
- `collaborations.html`, `inquiries.html`: live inquiry forms
- `invitations.html`: Coming Soon
- `404.html`, `robots.txt`, `sitemap.xml`: in place

## Forms

All three forms post to FormSubmit, which forwards to `atelier@liaarmonia.com`:

| Page | Form | Lands on |
|---|---|---|
| `wedding-design.html` | private design consultation | thank-you modal, stays on page |
| `inquiries.html` | atelier inquiry | `inquiry-received.html` |
| `collaborations.html` | collaboration inquiry | `collaboration-received.html` |

**One-time activation:** submit each form once on the live site. FormSubmit sends
a confirmation email per recipient address; click the link once and all three are
active from then on (they share the same recipient).

Reply-To is set to the sender, so replying in Gmail writes back to them directly.

## Before announcing

1. Submit each of the three forms once and confirm the email arrives
2. Click through all 13 concierge questions on desktop and mobile
3. Check the thank-you modal appears and closes
4. Confirm `https://liaarmonia.com` shows the padlock and `www` redirects correctly
5. Open `/robots.txt` and `/404.html` to confirm the current build is deployed

## Consultation behaviour

- Non-binding design-fee indication is shown before the request
- The client proposes a date, time and timezone
- No appointment is confirmed automatically
- Diana reviews each inquiry and confirms or proposes another time personally
