const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const pages = fs.readdirSync(root).filter((f) => f.endsWith(".html") && f !== "404.html");
const pick = (html, rx) => (html.match(rx) || [])[1];

test("every page has its own title and description of a sensible length", () => {
  for (const rx of [/<title>(.*?)<\/title>/, /<meta name="description" content="([^"]*)"/]) {
    const all = pages.map((f) => pick(read(f), rx));
    assert.equal(new Set(all).size, pages.length);
  }
  for (const f of pages) {
    const t = pick(read(f), /<title>(.*?)<\/title>/), d = pick(read(f), /<meta name="description" content="([^"]*)"/);
    assert.ok(t.length >= 30 && t.length <= 75, `${f} title ${t.length}`);
    assert.ok(d.length >= 80 && d.length <= 165, `${f} description ${d.length}`);
  }
});
test("every page has one main heading and one canonical address, listed in the sitemap", () => {
  const map = read("sitemap.xml");
  for (const f of pages) {
    const html = read(f);
    assert.equal(html.match(/<h1/g).length, 1, f);
    assert.equal(html.match(/rel="canonical"/g).length, 1, f);
    assert.ok(map.includes(`<loc>${pick(html, /rel="canonical" href="([^"]+)"/)}</loc>`), f);
  }
  assert.equal(map.match(/<loc>/g).length, pages.length);
});
test("company details for search engines are valid and use no ratings", () => {
  for (const f of pages) for (const m of read(f).matchAll(/ld\+json">(.*?)<\/script>/g)) {
    assert.ok(JSON.parse(m[1])["@graph"].length);
    assert.doesNotMatch(m[1], /rating|review/i);
  }
  assert.match(read("index.html"), /"@type":"Organization"/);
});
test("links and pictures point to files that exist", () => {
  for (const f of [...pages, "404.html"]) for (const m of read(f).replace(/<base [^>]*>/, "").matchAll(/(?:href|src)="(?!https?:|mailto:|#)([^"?#]+)[^"]*"/g))
    assert.ok(fs.existsSync(path.join(root, m[1])), `${f} -> ${m[1]}`);
});
test("the 404 page stays out of search", () => assert.match(read("404.html"), /noindex/));
