import {
  createFlow,
  layout,
  organization,
  type Id,
  type Props,
  type Options,
} from "../src/index.js";
import { samples } from "./samples.js";
import { words } from "./words.js";
const lang = document.documentElement.lang === "fa" ? "fa" : "en";
const say = words[lang];
const { graph, team, labels } = samples[lang];
const get = (id: string) => document.getElementById(id)!;
const select = (id: string) => (get(id) as HTMLSelectElement).value;
const area = get("canvas"),
  source = get("source"),
  input = get("input") as HTMLTextAreaElement;
let cleanup = () => {},
  generation = 0;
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
    select("mode") === "OrgChart"
      ? { data: team }
      : select("mode") === "Story"
        ? { ...graph, story: [1, 2, 3, 2, 4] }
        : graph,
    null,
    2,
  );
}
async function render() {
  const token = ++generation,
    mode = select("mode"),
    org = mode === "OrgChart",
    framework = select("framework");
  try {
    const raw = JSON.parse(input.value);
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
    if (mode === "Story" && !raw.story?.length) throw Error(say.steps);
    const opts: Options = {
      direction: select("direction") as Options["direction"],
      theme: select("theme") as Options["theme"],
      dir: select("dir") as Options["dir"],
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
    source.textContent =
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
const viewer = createFlow(document.querySelector('#diagram'), props)`;
  } catch (e) {
    get("err").textContent = e instanceof Error ? e.message : String(e);
  }
}
get("mode").onchange = example;
get("settings").onchange = () => void render();
get("apply").onclick = () => void render();
get("reset").onclick = () => {
  example();
  void render();
};
example();
void render();
