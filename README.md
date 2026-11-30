# Casava website

The public website for Casava, a catering automation platform for food businesses.

## Structure

```text
.
├── index.html                 # Marketing homepage
├── casava.html                # Casava product page
├── zara.html                  # Zara product page
├── expo.html                  # Expo product page
├── assets/
│   ├── css/                   # Shared site and product-page styles
│   ├── js/                    # Shared interactions
│   └── images/
│       ├── brand/             # Logos and favicons
│       ├── collage/           # Homepage catering collage
│       └── site/              # General marketing photography
├── docs/brand/                # Local-only brand source documents
└── operational pages          # Onboarding, quote, verification and Expo app
```

The operational root pages remain in place because existing customer and webhook URLs depend on them:

- `onboard.html`
- `quote.html`
- `verify.html`
- `expo_app.html`
- `privacy.html`
- `terms.html`

## Local preview

Serve the repository root with any static HTTP server, then open `index.html`.

Run `node scripts/validate.mjs` to verify that page assets and deployment configuration resolve correctly.

## Deployment

The site is configured for Vercel with clean URLs. Legacy `/pricing` and `/faq` routes redirect to the equivalent homepage sections.
