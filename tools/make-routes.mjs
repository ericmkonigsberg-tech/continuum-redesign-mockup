// Gives every page its own address on a plain static host.
// After the build, copies index.html to <page>/index.html for each page and service, with that
// page's own title, description and address, and (for the production build) writes sitemap.xml
// and robots.txt.   Usage: node tools/make-routes.mjs <mode> <outDir>
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const [mode = "production", outDir = "dist"] = process.argv.slice(2);
const envFile = mode === "production" || mode === "mockup" ? ".env" : `.env.${mode}`;
const env = Object.fromEntries(
  readFileSync(envFile, "utf8")
    .split("\n")
    .filter((line) => line.includes("=") && !line.trim().startsWith("#"))
    .map((line) => [line.slice(0, line.indexOf("=")).trim(), line.slice(line.indexOf("=") + 1).trim()]),
);
const siteUrl = env.VITE_SITE_URL;
const isProduction = env.VITE_SITE_MODE === "production";
// Hosts that serve files only by exact name get /team.html as well as /team/index.html
const fileAddresses = env.VITE_PAGE_ADDRESSES === "files";
const addressFor = (path) => siteUrl + (path ? path + (fileAddresses ? ".html" : "/") : "");
const routes = JSON.parse(readFileSync("src/routes.json", "utf8"));
const template = readFileSync(join(outDir, "index.html"), "utf8");
const esc = (text) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function pageHtml(path, title, description) {
  const url = addressFor(path);
  let html = template;
  if (isProduction) html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  return html
    .replace(/(<meta name="description" content=")[^"]*"/, `$1${esc(description)}"`)
    .replace(/(<meta property="og:description" content=")[^"]*"/, `$1${esc(description)}"`)
    .replace(/(<meta property="og:title" content=")[^"]*"/, `$1${esc(title)}"`)
    .replace(/(<meta property="og:url" content=")[^"]*"/, `$1${url}"`)
    .replace(/(<link rel="canonical" href=")[^"]*"/, `$1${url}"`);
}

const entries = [];
for (const page of Object.values(routes.pages)) entries.push([page.path, page.title, page.description]);
for (const service of Object.values(routes.services)) {
  entries.push([
    `${routes.pages.services.path}/${service.slug}`,
    `Continuum | ${service.title}`,
    service.description,
  ]);
}
// Insight documents have their own pages in the mock-up only
if (!isProduction) {
  const insights = JSON.parse(readFileSync("src/insightContent.json", "utf8"));
  for (const slug of Object.keys(insights)) {
    entries.push([`${routes.pages.insights.path}/${slug}`, routes.pages.insights.title, routes.pages.insights.description]);
  }
}
for (const [path, title, description] of entries) {
  const dir = path ? join(outDir, path) : outDir;
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), pageHtml(path, title, description));
  if (fileAddresses && path) writeFileSync(join(outDir, path + ".html"), pageHtml(path, title, description));
}
// Unknown addresses fall back to the homepage on hosts that serve 404.html
writeFileSync(join(outDir, "404.html"), template);

if (isProduction && env.VITE_ROBOTS.startsWith("index")) {
  const urls = entries.map(([path]) => `  <url><loc>${addressFor(path)}</loc></url>`).join("\n");
  writeFileSync(
    join(outDir, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  );
  writeFileSync(join(outDir, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}sitemap.xml\n`);
} else {
  writeFileSync(join(outDir, "robots.txt"), "User-agent: *\nDisallow: /\n");
}
console.log(`${mode}: ${entries.length} page addresses written to ${outDir}`);
