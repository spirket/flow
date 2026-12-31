import { build } from "esbuild";
import {
  copyFileSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { gzipSync } from "node:zlib";
import { codeBox, markdown } from "./markdown.ts";
import { words } from "./words.ts";
const root = "site-dist/";
rmSync(root, { recursive: true, force: true });
mkdirSync(root);
await build({
  entryPoints: ["site/main.ts", "site/docs.ts"],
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
for (const file of [
  "mark.svg",
  "page.css",
  "flow.png",
  "flow-fa.png",
  "team.png",
])
  copyFileSync("site/" + file, root + file);
copyFileSync("dist/style.css", root + "style.css");
const core = await build({
  entryPoints: ["dist/index.js"],
  minify: true,
  bundle: true,
  write: false,
  format: "esm",
});
const size = (gzipSync(core.outputFiles[0]!.contents).length / 1024).toFixed(1);
const { version } = JSON.parse(readFileSync("package.json", "utf8"));
const url = "https://spirket.github.io/flow/";
const spirket = "https://spirket.github.io";
const repo = "https://github.com/spirket/flow";

for (const lang of ["en", "fa"] as const) {
  const t = words[lang];
  const folder = lang === "en" ? "" : "fa/";
  const readme = readFileSync(
    lang === "en" ? "README.md" : "README.fa.md",
    "utf8",
  );
  const { html, headings } = markdown(readme, t.copy, t.docsTitle);

  const page = (
    path: string,
    title: string,
    body: string,
    scripts: string[],
  ) => {
    const here = folder + path;
    const up = "../".repeat(here.split("/").length - 1) || "./";
    const home = up + folder;
    mkdirSync(root + here, { recursive: true });
    writeFileSync(
      root + here + "index.html",
      `<!doctype html>
<html lang="${lang}" dir="${t.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${t.description}">
<link rel="canonical" href="${url + here}">
<link rel="alternate" hreflang="en" href="${url + path}">
<link rel="alternate" hreflang="fa" href="${url}fa/${path}">
<link rel="alternate" hreflang="x-default" href="${url + path}">
<meta property="og:type" content="website">
<meta property="og:url" content="${url + here}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${t.description}">
<meta property="og:image" content="${url}${lang === "en" ? "flow" : "flow-fa"}.png">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify({
        "@context": "https://schema.org",
        "@type": "SoftwareSourceCode",
        name: "Spirket Flow",
        url: url + here,
        inLanguage: lang,
        codeRepository: repo,
        programmingLanguage: "TypeScript",
        runtimePlatform: ["React", "Vue", "JavaScript"],
      })}</script>
<link rel="icon" href="${up}mark.svg">
<link rel="stylesheet" href="${up}page.css">
<link rel="stylesheet" href="${up}style.css">
${scripts.map((name) => `<script type="module" src="${up}${name}.js"></script>`).join("\n")}
<script src="${spirket}/assets/packages-menu.js" defer></script>
</head>
<body>
<header>
<div class="names"><a class="by" href="${spirket}/${folder}">Spirket</a><a class="brand" href="${home}"><img src="${up}mark.svg" width="34" height="34" alt="">Flow</a></div>
<nav><a href="${home}#play">${t.playground}</a><a href="${home}docs/">${t.docs}</a><a href="https://www.npmjs.com/package/@spirket/flow">npm</a><a href="${repo}">GitHub</a><spirket-packages lang="${lang}" current="flow"><a href="${spirket}/${folder}packages/">${t.packages}</a></spirket-packages><a href="${up}${lang === "en" ? "fa/" : ""}${path}" lang="${t.other}" hreflang="${t.other}">${t.otherName}</a></nav>
</header>
${body}
<footer><a href="${spirket}/${folder}packages/flow/">Spirket</a><a href="${repo}/issues">${t.issue}</a><span>MIT · <bdi>Flow ${version}</bdi></span></footer>
</body>
</html>
`,
    );
  };
  const field = (name: string, id: string, values: Record<string, string>) =>
    `<label>${name}<select id="${id}">${Object.entries(values)
      .map(([value, text]) => `<option value="${value}">${text}</option>`)
      .join("")}</select></label>`;
  const managers = ["npm install", "pnpm add", "yarn add", "bun add"];

  page(
    "",
    t.title,
    `<main><h1>${t.h1}</h1><p>${t.lead}</p>
<div id="play"><div id="settings">${field(t.view, "mode", t.views)}${field(t.framework, "framework", { React: "React", Vue: "Vue", JavaScript: "JavaScript" })}${field(t.layout, "direction", t.layouts)}${field(t.theme, "theme", t.themes)}${field(t.text, "dir", t.texts)}<label><input id="mini" type="checkbox" checked>${t.minimap}</label></div>
<div id="canvas"></div><p role="alert" id="err"></p>
<details><summary>${t.edit}</summary><div><textarea id="input" aria-label="${t.json}" spellcheck="false" dir="ltr"></textarea><button id="apply">${t.apply}</button> <button id="reset">${t.reset}</button></div></details></div>
<p class="facts">${t.facts.replace("{{size}}", `<bdi>${size}</bdi>`)}</p>
<h2>${t.use}</h2><p>${t.install} <a href="docs/">${t.more}</a></p>
${codeBox(
  managers.map((command) => command + " @spirket/flow"),
  managers.map((command) => command.split(" ")[0]!),
  t.copy,
)}
<div class="code" dir="ltr"><div class="block"><pre id="source" tabindex="0"></pre><button type="button" id="copy" class="copy">${t.copy}</button></div></div></main>`,
    ["main", "docs"],
  );
  const links = headings
    .map(({ id, text }) => `<a href="#${id}">${text}</a>`)
    .join("");
  page(
    "docs/",
    `${t.docsTitle} · Spirket Flow`,
    `<main class="manual"><nav aria-label="${t.contents}">${links}</nav><article>${html}</article></main>`,
    ["docs"],
  );
}
writeFileSync(
  root + "sitemap.xml",
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    ["", "docs/", "fa/", "fa/docs/"]
      .map((path) => `<url><loc>${url + path}</loc></url>`)
      .join("") +
    "</urlset>",
);
