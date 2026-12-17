# Production build

`npm run build:site` writes the production site to `dist-site/`. Upload the contents of that folder to the web host.

It differs from the mock-up in four ways: no mock-up bar, visible to search engines (with `sitemap.xml` and `robots.txt`), each page titled for the browser tab and for search results, and built for the root of `https://www.continuumaltservices.com/`. To use a different address, change `VITE_SITE_URL` and `VITE_BASE` in `.env.site` and rebuild.

Every page and advisory service has its own address (for example `/team/`, `/advisory-services/treasury/`). The list lives in `src/routes.json`.

`npm run build` builds the mock-up, plus a review copy of the production version at `/continuum-redesign-mockup/live/` that stays hidden from search engines.

## Still open before launch
- The contact form opens the visitor's email program. Connect it to a form service once the host is chosen.
- The Privacy Policy and Terms of Use carry a "Draft for legal review" notice until counsel approves them.
- Content still open: Accounting & Operations page wording (from the website slides), the Insights PDFs at source, Brian Murphy's photo.
