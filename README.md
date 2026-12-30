# Leonhard Solutions website

Plain HTML, CSS and JavaScript. No build step.

- View it: `python3 -m http.server 8123 --bind 127.0.0.1`, then open http://127.0.0.1:8123/
- Test it: `node --test tests/*.test.js`
- After adding a page or changing the web address: `node tools/seo.mjs https://the-address`
- The address that receives requests is in `config.js`.
