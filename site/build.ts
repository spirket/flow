import { build } from "esbuild";
import {
  existsSync,
  mkdirSync,
  writeFileSync,
  copyFileSync,
  readFileSync,
} from "node:fs";
const root = "site-dist/";
mkdirSync(root + "docs", { recursive: true });
await build({
  entryPoints: ["site/main.ts"],
  format: "esm",
  splitting: true,
  bundle: true,
  minify: true,
  outdir: root,
  define: {
    "process.env.NODE_ENV": '"production"',
    __VUE_OPTIONS_API__: "true",
    __VUE_PROD_DEVTOOLS__: "false",
    __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: "false",
  },
});
for (const file of ["mark.svg", "page.css"])
  copyFileSync("site/" + file, root + file);
copyFileSync("dist/style.css", root + "style.css");
const url = "https://spirket.github.io/flow/";
const escape = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const docs = readFileSync("README.md", "utf8")
  .split(/^## /m)
  .slice(1)
  .map((block) => {
    const [title, ...lines] = block.trim().split("\n");
    const id = title!.toLowerCase().replaceAll(" ", "-");
    const content = lines
      .join("\n")
      .split(/```[^\n]*\n?/)
      .map((s, i) =>
        i % 2
          ? "<pre>" + escape(s.trim()) + "</pre>"
          : escape(s)
              .trim()
              .split(/\n\n/)
              .map(
                (x) =>
                  "<p>" + x.replace(/`([^`]+)`/g, "<code>$1</code>") + "</p>",
              )
              .join(""),
      )
      .join("");
    return { title, id, content };
  });
function page(path: string, title: string, html: string) {
  const prefix = path ? "../" : "./";
  writeFileSync(
    root + path + "index.html",
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} · Spirket Flow</title><meta name="description" content="Build interactive flowcharts and collapsible organization charts from data. Try guided paths, zoom and automatic layout with React, Vue and JavaScript."><link rel="canonical" href="${url + path}"><meta property="og:image" content="${url}flow.png"><link rel="icon" href="${prefix}mark.svg"><link rel="stylesheet" href="${prefix}page.css"><link rel="stylesheet" href="${prefix}style.css"></head><body>
<nav><a class="brand" href="${prefix}"><img src="${prefix}mark.svg" alt="">Spirket Flow</a><a href="${prefix}#play">Playground</a><a href="${prefix}docs/">Documentation</a><a href="https://www.npmjs.com/package/@spirket/flow">npm</a><a href="https://github.com/spirket/flow">GitHub</a></nav>
<main>${html}</main><footer><a href="https://spirket.github.io/">Spirket</a><a href="${prefix}docs/#installation">Install</a><a href="https://github.com/spirket/flow/issues">Report an issue</a>MIT</footer></body></html>`,
  );
}
function field(name: string, id: string, values: string[]) {
  return (
    "<label>" +
    name +
    '<select id="' +
    id +
    '">' +
    values.map((x) => "<option>" + x + "</option>").join("") +
    "</select></label>"
  );
}
page(
  "",
  "Flowcharts and org charts for React and Vue",
  `<h1>Follow a decision. Map a team.</h1><p>Drop in your data and Flow places the cards and connectors. Try the review loop in Story or open OrgChart and select a manager to fold a team.</p>
<div id="play"><div id="settings">${field("View", "mode", ["Flowchart", "OrgChart", "Story"])}${field("Framework", "framework", ["React", "Vue", "JavaScript"])}${field("Layout", "direction", ["vertical", "horizontal"])}${field("Theme", "theme", ["light", "dark"])}${field("Text", "dir", ["ltr", "rtl"])}<label><input id="mini" type="checkbox" checked>Mini map</label></div>
<div id="canvas"></div><p role="alert" id="err"></p>
<details><summary>Edit diagram data</summary><div><textarea id="input" aria-label="Diagram JSON" spellcheck="false"></textarea><button id="apply">Apply data</button> <button id="reset">Reset example</button></div></details></div>
<h2>Use this diagram</h2><p>Install <a href="docs/#installation">@spirket/flow</a> and copy the example for your framework.</p><button id="copy">Copy</button><pre id="source"></pre><script type="module" src="main.js"></script>`,
);
page(
  "docs/",
  "Documentation",
  `<h1>Flow documentation</h1><article><aside>${docs.map((d) => '<a href="#' + d.id + '">' + d.title + "</a>").join("")}</aside><div>${docs.map((d) => '<section id="' + d.id + '"><h2>' + d.title + "</h2>" + d.content + "</section>").join("")}</div></article>`,
);
writeFileSync(
  root + "sitemap.xml",
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' +
    url +
    "</loc></url><url><loc>" +
    url +
    "docs/</loc></url></urlset>",
);

for (const name of ["flow.png", "team.png"]) {
  if (existsSync("site/" + name)) copyFileSync("site/" + name, root + name);
}
