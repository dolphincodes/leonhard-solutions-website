// Writes the search details that depend on the web address into every page,
// plus sitemap.xml and robots.txt.
// Run again after adding a page or changing the address:
//   node tools/seo.mjs https://leonhardsolutions.com
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const site = (process.argv[2] || "").replace(/\/+$/, "");
if (!/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(\/[\w.-]+)*$/.test(site)) {
  console.error("Give the full web address, for example: node tools/seo.mjs https://leonhardsolutions.com");
  process.exit(1);
}
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const pages = fs.readdirSync(root).filter((f) => f.endsWith(".html") && f !== "404.html").sort();
const address = (f) => site + "/" + (f === "index.html" ? "" : f);
const services = new Set([...read("services.html").matchAll(/class="more" href="([^"]+)"/g)].map((m) => m[1]));
const email = read("config.js").match(/email: "([^"]*)"/)[1];

for (const f of pages) {
  const html = read(f);
  const title = html.match(/<title>(.*?)<\/title>/)[1];
  const about = html.match(/<meta name="description" content="([^"]*)"/)[1];
  const facts = [];
  if (f === "index.html") {
    facts.push(
      { "@type": "Organization", "@id": site + "/#company", name: "Leonhard Solutions", url: site + "/", logo: site + "/images/logo.png", email, description: about },
      { "@type": "WebSite", name: "Leonhard Solutions", url: site + "/", publisher: { "@id": site + "/#company" } }
    );
  } else if (services.has(f)) {
    const name = html.match(/aria-current="page">(.*?)</)[1];
    facts.push({
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Services", item: address("services.html") },
        { "@type": "ListItem", position: 2, name, item: address(f) }
      ]
    });
  }
  const tags = [
    `<link rel="canonical" href="${address(f)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="Leonhard Solutions">`,
    `<meta property="og:title" content="${title}">`,
    `<meta property="og:description" content="${about}">`,
    `<meta property="og:url" content="${address(f)}">`,
    `<meta property="og:image" content="${site}/images/share.png">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    ...(facts.length ? [`<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": facts })}</script>`] : [])
  ];
  const next = html.replace(/<!-- seo -->[\s\S]*?<!-- \/seo -->/, () => `<!-- seo -->\n${tags.join("\n")}\n<!-- /seo -->`);
  if (!next.includes('rel="canonical"')) throw new Error(f + " has no place for search details");
  fs.writeFileSync(path.join(root, f), next);
}
const folder = new URL(site + "/").pathname; // "/" on its own domain, "/name/" on GitHub
fs.writeFileSync(path.join(root, "404.html"), read("404.html").replace(/<base href="[^"]*">/, `<base href="${folder}">`));
fs.writeFileSync(path.join(root, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((f) => `  <url><loc>${address(f)}</loc></url>`).join("\n")}\n</urlset>\n`);
fs.writeFileSync(path.join(root, "robots.txt"), `User-agent: *\nDisallow: ${folder}tests/\nDisallow: ${folder}tools/\n\nSitemap: ${site}/sitemap.xml\n`);
console.log(`${pages.length} pages set to ${site}`);
