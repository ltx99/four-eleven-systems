#!/usr/bin/env node
/*
 * Builds js/icons.js: a small replacement for the full Lucide library that
 * contains only the icons this site uses (every data-lucide="..." name found
 * in the site's .html files) and a createIcons() that produces the same SVG
 * markup Lucide does.
 *
 * Usage (the full library is kept at _build/lucide.min.js):
 *   node _build/build-icons.js _build/lucide.min.js
 * Re-run after adding a new icon name to any page.
 */
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const libPath = process.argv[2];
if (!libPath) {
  console.error("Usage: node _build/build-icons.js path/to/lucide.min.js");
  process.exit(1);
}
const { icons } = require(path.resolve(libPath));

function htmlFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name.startsWith(".") || e.name === "_build" || e.name === "node_modules" ? [] : htmlFiles(p);
    return e.name.endsWith(".html") ? [p] : [];
  });
}

const names = new Set();
for (const f of htmlFiles(root)) {
  for (const m of fs.readFileSync(f, "utf8").matchAll(/data-lucide="([a-z0-9-]+)"/g)) names.add(m[1]);
}

const toPascal = (s) => s.replace(/(^|-)([a-z0-9])/g, (_, __, c) => c.toUpperCase());
const picked = {};
const missing = [];
for (const n of [...names].sort()) {
  const node = icons[toPascal(n)];
  if (node) picked[n] = node;
  else missing.push(n);
}
if (missing.length) {
  console.error("Icons not found in the library:", missing.join(", "));
  process.exit(1);
}

const out = `/* Lucide icons used on this site (ISC License, https://lucide.dev). Built by _build/build-icons.js; do not hand-edit. */
(function () {
  var ICONS = ${JSON.stringify(picked)};
  var SVG_NS = "http://www.w3.org/2000/svg";
  var BASE = { xmlns: SVG_NS, width: "24", height: "24", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" };

  function build(el) {
    var name = el.getAttribute("data-lucide");
    var node = ICONS[name];
    if (!node) { console.warn("Icon not in js/icons.js: " + name + " (run _build/build-icons.js)"); return; }
    var svg = document.createElementNS(SVG_NS, "svg");
    var k;
    for (k in BASE) svg.setAttribute(k, BASE[k]);
    for (var i = 0; i < el.attributes.length; i++) {
      var a = el.attributes[i];
      if (a.name !== "class") svg.setAttribute(a.name, a.value);
    }
    if (!svg.hasAttribute("aria-hidden")) svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("class", ("lucide lucide-" + name + " " + (el.getAttribute("class") || "")).trim());
    node.forEach(function (child) {
      var c = document.createElementNS(SVG_NS, child[0]);
      for (var key in child[1]) c.setAttribute(key, child[1][key]);
      svg.appendChild(c);
    });
    el.parentNode.replaceChild(svg, el);
  }

  window.lucide = {
    icons: ICONS,
    createIcons: function () {
      Array.prototype.forEach.call(document.querySelectorAll("[data-lucide]:not(svg)"), build);
    }
  };
})();
`;
fs.writeFileSync(path.join(root, "js/icons.js"), out);
console.log(`js/icons.js: ${Object.keys(picked).length} icons, ${(out.length / 1024).toFixed(1)} KB`);
