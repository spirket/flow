import {
  createFlow,
  layout,
  organization,
  type Id,
  type Props,
  type Options,
} from "../src/index.js";
import { highlight } from "./markdown.js";
import { refundPath, samples } from "./samples.js";
import { words } from "./words.js";
const lang = document.documentElement.lang === "fa" ? "fa" : "en";
const say = words[lang];
const { graph, team, refund, company, labels } = samples[lang];
const dir = say.dir;
const get = (id: string) => document.getElementById(id)!;
const chosen = (name: string) =>
  document.querySelector<HTMLInputElement>(`[name="${name}"]:checked`)!.value;
const choose = (name: string, value: string) => {
  document.querySelector<HTMLInputElement>(
    `[name="${name}"][value="${value}"]`,
  )!.checked = true;
};
const area = get("canvas"),
  source = get("source"),
  input = get("input") as HTMLTextAreaElement;
let cleanup = () => {},
  generation = 0,
  framework = "React";

// A diagram takes the wheel to zoom. Here the page must still scroll over it.
for (const id of ["refund", "company", "canvas"])
  get(id).addEventListener(
    "wheel",
    (event) => {
      if (!event.ctrlKey && !event.metaKey) event.stopPropagation();
    },
    true,
  );

// The first screen: the whole refund, or the same diagram one step at a time.
const walk = get("walk"),
  caption = get("caption");
let refundView = createFlow(get("refund"), {
  ...refund,
  dir,
  labels: { ...labels, diagram: say.refund },
  controls: false,
});
let walking = false;
walk.onclick = () => {
  walking = !walking;
  refundView.destroy();
  refundView = createFlow(get("refund"), {
    ...refund,
    dir,
    labels: { ...labels, diagram: say.refund },
    controls: false,
    ...(walking
      ? {
          story: refundPath,
          onStep: (i: number) => (caption.textContent = say.steps[i]!),
        }
      : {}),
  });
  caption.textContent = walking ? say.steps[0] : "";
  walk.textContent = walking ? say.whole : say.walk;
  get("refund").parentElement!.classList.toggle("walking", walking);
  if (walking && matchMedia("(max-width: 900px)").matches)
    get("refund").parentElement!.scrollIntoView({ block: "start" });
};

// Ten cards are too small to read on a phone, so it gets the shorter list.
createFlow(get("company"), {
  data: matchMedia("(max-width: 750px)").matches
    ? company.filter(({ id }) => [1, 2, 3, 5, 7].includes(Number(id)))
    : company,
  dir,
  labels,
  searchable: true,
});

// The code that a person would write: short lines, and no option that is already the default.
function write(value: unknown): string {
  if (Array.isArray(value)) return "[" + value.map(write).join(", ") + "]";
  if (value && typeof value === "object")
    return (
      "{ " +
      Object.entries(value)
        .map(
          ([key, v]) =>
            (/^\w+$/.test(key) ? key : write(key)) + ": " + write(v),
        )
        .join(", ") +
      " }"
    );
  return typeof value === "string"
    ? "'" +
        JSON.stringify(value)
          .slice(1, -1)
          .replaceAll('\\"', '"')
          .replaceAll("'", "\\'") +
        "'"
    : String(value);
}
const defaults: Record<string, unknown> = {
  direction: "vertical",
  theme: "light",
  dir: "ltr",
  minimap: false,
  searchable: false,
};
const listing = (props: object) =>
  "{\n" +
  Object.entries(props)
    .filter(([key, value]) => value !== undefined && defaults[key] !== value)
    .map(([key, value]) =>
      Array.isArray(value) && typeof value[0] === "object"
        ? `  ${key}: [\n${value.map((item) => `    ${write(item)},\n`).join("")}  ],\n`
        : `  ${key}: ${write(value)},\n`,
    )
    .join("") +
  "}";
function example() {
  input.value = JSON.stringify(
    chosen("mode") === "OrgChart"
      ? { data: team }
      : chosen("mode") === "Story"
        ? { ...graph, story: [1, 2, 3, 2, 4] }
        : graph,
    null,
    2,
  );
}
async function render() {
  const token = ++generation,
    mode = chosen("mode"),
    org = mode === "OrgChart";
  try {
    let raw;
    try {
      raw = JSON.parse(input.value);
    } catch {
      throw Error(say.invalid);
    }
    if (
      org
        ? !Array.isArray(raw?.data)
        : !Array.isArray(raw?.nodes) || !Array.isArray(raw?.edges)
    )
      throw Error(say.shape);
    const data = org
      ? { data: raw.data }
      : {
          nodes: raw.nodes,
          edges: raw.edges,
          ...(mode === "Story" ? { story: raw.story } : {}),
        };
    if (mode === "Story" && !raw.story?.length) throw Error(say.noSteps);
    const opts: Options = {
      direction: chosen("direction") as Options["direction"],
      theme: chosen("theme") as Options["theme"],
      dir: chosen("dir") as Options["dir"],
      minimap: (get("mini") as HTMLInputElement).checked,
      searchable: mode !== "Story",
      labels,
    };
    const props: Props = { ...data, ...opts };
    if ("data" in props) {
      organization(props.data);
    } else {
      const grid = layout(props);
      if (props.story?.some((id: Id) => !grid.positions.has(id)))
        throw Error("Unknown story node");
    }
    const fn =
      framework === "React"
        ? (await import("./react.js")).mount
        : framework === "Vue"
          ? (await import("./vue.js")).mount
          : (host: HTMLElement, p: Props) => createFlow(host, p).destroy;
    if (token !== generation) return;
    const view = document.createElement("div");
    cleanup();
    area.replaceChildren(view);
    cleanup = fn(view, props);
    get("err").textContent = "";
    const name = org ? "OrgChart" : "Flow",
      path = "@spirket/flow",
      code = "const props = " + listing(props) + " as const";
    source.innerHTML = highlight(
      framework === "React"
        ? `import { ${name} } from '${path}/react'
import '${path}/style.css'

${code}
export default function Diagram() {
  return <${name} {...props} />
}`
        : framework === "Vue"
          ? `<script setup lang="ts">
import { ${name} } from '${path}/vue'
import '${path}/style.css'

${code}
</script>
<template><${name} v-bind="props" /></template>`
          : `import { createFlow } from '${path}'
import '${path}/style.css'

${code.replace(/ as const$/, "")}
const viewer = createFlow(document.querySelector('#diagram'), props)`,
    );
  } catch (e) {
    get("err").textContent = e instanceof Error ? e.message : String(e);
  }
}
get("settings").onchange = (event) => {
  if ((event.target as HTMLInputElement).name === "mode") example();
  void render();
};
for (const option of document.querySelectorAll<HTMLInputElement>(
  '[name="panel"]',
))
  option.onchange = () => {
    const data = option.value === "Data";
    get("data").hidden = !data;
    get("output").hidden = data;
    if (data) return;
    framework = option.value;
    void render();
  };
let typing = 0;
input.oninput = () => {
  clearTimeout(typing);
  typing = window.setTimeout(render, 250);
};
get("reset").onclick = () => {
  example();
  void render();
};
// A browser can keep the choices of the last visit.
choose("dir", dir);
choose("panel", "Data");
example();
void render();
