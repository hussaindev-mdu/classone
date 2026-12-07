# Careers form → email with resume (Cloudflare Worker + Resend)

Receives the Careers form and emails the details plus the resume (as an attachment) to the
company inbox through the Resend API. No Email Routing and no MX changes are needed.

Needs: a Resend account with `class1consulting.com` verified, and an API key stored as the
Worker secret `RESEND_API_KEY`. Settings live in `wrangler.toml`; the site points at the
Worker through `forms.careersEndpoint` in `lib/site-config.ts`.

Deploy (from this folder, Node 22): `npx wrangler login`, `npx wrangler secret put RESEND_API_KEY`,
then `npx wrangler deploy`.
