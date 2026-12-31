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

const chapters = { en: "", fa: "" };
for (const lang of ["en", "fa"] as const) {
  const t = words[lang];
  const folder = lang === "en" ? "" : "fa/";
  const readme = readFileSync(
    lang === "en" ? "README.md" : "README.fa.md",
    "utf8",
  );
  const { html, headings } = markdown(readme, t.copy, t.docsTitle);
  chapters[lang] = headings
    .map(({ id, text }) => `- [${text}](${url}${lang === "en" ? "" : "fa/"}docs/#${id})`)
    .join("\n");

  const page = (
    path: string,
    title: string,
    body: string,
    scripts: string[],
    kind: string,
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
<body class="${kind}">
<header>
<div class="names"><a class="by" href="${spirket}/${folder}">Spirket</a><a class="brand" href="${home}"><img src="${up}mark.svg" width="34" height="34" alt="">Flow</a></div>
<nav><a class="wide" href="${home}#play">${t.playground}</a><a href="${home}docs/">${t.docs}</a><a class="wide" href="https://www.npmjs.com/package/@spirket/flow">npm</a><a class="wide" href="${repo}">GitHub</a><spirket-packages lang="${lang}" current="flow"><a href="${spirket}/${folder}packages/">${t.packages}</a></spirket-packages><a href="${up}${lang === "en" ? "fa/" : ""}${path}" lang="${t.other}" hreflang="${t.other}">${t.otherName}</a></nav>
</header>
${body}
<footer><div><a href="${spirket}/${folder}packages/flow/">Spirket</a><a href="${home}#play">${t.playground}</a><a href="${home}docs/">${t.docs}</a><a href="https://www.npmjs.com/package/@spirket/flow">npm</a><a href="${repo}">GitHub</a><a href="${repo}/issues">${t.issue}</a><span>MIT · <bdi>Flow ${version}</bdi></span></div></footer>
</body>
</html>
`,
    );
  };
  const choice = (name: string, id: string, values: Record<string, string>) =>
    `<fieldset class="choice"><legend>${name}</legend>${Object.entries(values)
      .map(
        ([value, text], i) =>
          `<label><input type="radio" name="${id}" value="${value}"${i ? "" : " checked"}><span>${text}</span></label>`,
      )
      .join("")}</fieldset>`;
  const managers = ["npm install", "pnpm add", "yarn add", "bun add"];
  const guides = headings.filter(({ id }) =>
    ["react", "vue", "nextjs", "nuxt", "javascript"].includes(id),
  );

  page(
    "",
    t.title,
    `<main>
<section class="hero"><div class="intro"><h1>${t.h1}<span class="what">${t.what}</span></h1><p>${t.lead}</p>
<button type="button" id="walk">${t.walk}</button>
<p class="facts">${t.facts.replace("{{size}}", `<bdi>${size}</bdi>`)}</p></div>
<div class="stage"><div id="refund"></div><p id="caption" aria-live="polite"></p></div></section>
<section class="team"><div class="intro"><h2>${t.teamTitle}</h2><p>${t.teamLead}</p></div><div id="company"></div></section>
<section class="play" id="play"><h2>${t.playTitle}</h2><p>${t.playLead}</p>
<div class="bench"><form id="settings">${choice(t.view, "mode", t.views)}${choice(t.layout, "direction", t.layouts)}${choice(t.theme, "theme", t.themes)}${choice(t.text, "dir", t.texts)}<label class="check"><input id="mini" type="checkbox" checked>${t.minimap}</label></form>
<div class="view"><div id="canvas"></div><p>${t.zoom}</p></div>
<div class="panel">${choice(t.code, "panel", { Data: t.data, React: "React", Vue: "Vue", JavaScript: "JavaScript" })}
<div id="data"><textarea id="input" aria-label="${t.json}" spellcheck="false" dir="ltr"></textarea><p role="alert" id="err"></p><button type="button" id="reset">${t.reset}</button></div>
<div class="code" dir="ltr" id="output" hidden><div class="block"><pre id="source" tabindex="0"></pre><button type="button" class="copy">${t.copy}</button></div></div></div></div></section>
<section class="start"><div><h2>${t.use}</h2><p>${t.install}</p></div><div>
${codeBox(
  managers.map((command) => command + " @spirket/flow"),
  managers.map((command) => command.split(" ")[0]!),
  t.copy,
)}
<ul>${guides.map(({ id, text }) => `<li><a href="docs/#${id}"><bdi>${text}</bdi></a></li>`).join("")}</ul></div></section>
</main>`,
    ["main", "docs"],
    "home",
  );
  const links = headings
    .map(({ id, text }) => `<a href="#${id}">${text}</a>`)
    .join("");
  page(
    "docs/",
    `${t.docsTitle} · Spirket Flow`,
    `<main class="manual"><details class="contents" open><summary>${t.contents}</summary><nav aria-label="${t.contents}">${links}</nav></details><article>${html}</article></main>`,
    ["docs"],
    "guide",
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

// llms.txt lists the pages for language models, as https://llmstxt.org describes.
writeFileSync(
  root + "llms.txt",
  `# Spirket Flow

> Flowcharts, decision trees and organization charts for React, Vue and plain JavaScript, from a list of nodes and edges or a list of people. It places the cards, draws the lines, and has zoom, search, a step-by-step path and right-to-left text. No runtime dependencies. MIT license.

Install it with \`npm install @spirket/flow\`. React uses \`@spirket/flow/react\`, Vue uses \`@spirket/flow/vue\`, and all need \`@spirket/flow/style.css\`.

## The guide

- [The whole guide in one Markdown file](https://raw.githubusercontent.com/spirket/flow/main/README.md)
${chapters.en}

## The guide in Persian

- [The whole guide in one Markdown file](https://raw.githubusercontent.com/spirket/flow/main/README.fa.md)
${chapters.fa}

## Source

- [Repository](https://github.com/spirket/flow)
- [npm](https://www.npmjs.com/package/@spirket/flow)
`,
);
