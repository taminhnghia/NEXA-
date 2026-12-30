# NEXA Consumer App refresh — review candidate
- Existing canonical repository only. No new Vercel project.
- Logo is selected master artwork, web optimized without drawing replacement glyphs.
- Home: voice/text search, immediate shop CTA, eight touch targets, two-column mobile product cards, direct onboarding, grouped support. Existing routes and data remain.
- Stock and prices come from the existing product model; generated photo atlas illustrates categories only.
- Vercel serverless adapter routes /api to existing Express handlers. Hosted preview mode only; owner/admin personas and newly registered identities are not publicly impersonable. Real login/register are blocked on hosted preview until durable auth exists.
- Existing memory store is not durable across functions/cold starts; do not market as fully operational production. Preserve noindex and payment/token/commercial gates OFF.
- Owner identity still requires verified server-side Supabase Auth. Do not assign the production owner role on client email or preview persona.
