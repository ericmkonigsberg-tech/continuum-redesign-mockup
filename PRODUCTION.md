# Production build

`npm run build:site` writes the production site to `dist-site/`. Upload the contents of that folder to the web host.

It differs from the mock-up in four ways: no mock-up bar, visible to search engines (with `sitemap.xml` and `robots.txt`), each page titled for the browser tab and for search results, and built for the root of `https://www.continuumaltservices.com/`. To use a different address, change `VITE_SITE_URL` and `VITE_BASE` in `.env.site` and rebuild.

Every page and advisory service has its own address (for example `/team/`, `/advisory-services/treasury/`). The list lives in `src/routes.json`.

`npm run build` builds the mock-up, plus a review copy of the production version at `/continuum-redesign-mockup/live/` that stays hidden from search engines.

## Still open before launch
- The contact form opens the visitor's email program. Connect it to a form service once the host is chosen.
- The Privacy Policy describes Wix hosting, Wix visitor analytics and Wix cookies. If the site is hosted elsewhere or uses a different analytics tool, update sections 2 and 4 and the "Last revised" date (LEGAL_REVISED in src/App.tsx). Neither legal page has been reviewed by counsel.
- Content still open: Accounting & Operations page wording (from the website slides), the Insights PDFs at source, Brian Murphy's photo.

## Contact form

The form posts to Web3Forms (`FORM_ENDPOINT` and `FORM_ACCESS_KEY` in `src/App.tsx`). Messages go to the email
address the access key was registered with. To change where they go, register a new key at web3forms.com with
that address and replace `FORM_ACCESS_KEY`. If sending fails, the page shows an error with the info@ address.

## Layout

The production build uses the Version 2 layout (`VITE_LAYOUT=open` in `.env.site` and `.env.sitepreview`), agreed with Jim and Brian on December 17, 2026. Remove that line to build the Version 1 layout.

## Page addresses

The production build uses addresses that name a file, such as `/team.html` and `/advisory-services/treasury.html` (`VITE_PAGE_ADDRESSES=files` in `.env.site`). Wix static hosting serves files only by their exact name and does not open `/team/index.html` for `/team/`, so the folder-style addresses returned Wix's 404 page on refresh. On a host that does open a folder's `index.html`, remove that line to get `/team/` addresses again.

## Insight pages

Each insight document has its own page (`/insights/<document>.html` in production) as well as its PDF. The text lives in `content/insights/*.md`; after editing one, run `node tools/make-insights.mjs` and rebuild. The document in the Featured card on the Insights page is set by `FEATURED_INSIGHT_ID` in `src/App.tsx`.
