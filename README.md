# Spirket Flow — flowcharts and org charts for React, Vue and JavaScript

Flow draws a flowchart or an organization chart from your data. You give it the nodes and the edges, and it places the cards, routes the lines and adds zoom, search and a small map. It has no runtime dependencies. [راهنمای فارسی](https://github.com/spirket/flow/blob/main/README.fa.md)

[Website and playground](https://spirket.github.io/flow/) · [npm](https://www.npmjs.com/package/@spirket/flow) · [Documentation](https://spirket.github.io/flow/docs/) · [Changelog](https://github.com/spirket/flow/blob/main/CHANGELOG.md) · [Issues](https://github.com/spirket/flow/issues)

[![Tests](https://github.com/spirket/flow/actions/workflows/ci.yml/badge.svg)](https://github.com/spirket/flow/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-MIT-14694b)](https://github.com/spirket/flow/blob/main/LICENSE)
[![npm version](https://img.shields.io/npm/v/@spirket/flow)](https://www.npmjs.com/package/@spirket/flow)

[![Flowchart of a request that goes back for review until it is approved](https://raw.githubusercontent.com/spirket/flow/main/site/flow.png)](https://spirket.github.io/flow/)

Use it to show an approval process, a decision tree or the people of a company. Flow is a viewer: people move around the diagram, fold teams and follow a path, but they don't drag cards or draw lines.

- Branches, loops and separate parts are placed for you, from top to bottom or from left to right.
- An organization chart folds and opens when someone selects a manager.
- Story mode walks through the diagram one step at a time.
- Mouse, touch and keyboard, a light and a dark theme, and right-to-left text.

## Installation

Choose one package manager.

```sh
npm install @spirket/flow
pnpm add @spirket/flow
yarn add @spirket/flow
bun add @spirket/flow
```

Import the stylesheet once in your application.

```ts
import '@spirket/flow/style.css'
```

## React

`Flow` takes the nodes and the edges. It needs React 18 or newer.

```tsx
'use client'
import { Flow, type Edge, type FlowNode } from '@spirket/flow/react'
import '@spirket/flow/style.css'

const nodes: FlowNode[] = [
  { id: 1, type: 'start', label: 'Request' },
  { id: 2, type: 'decision', label: 'Approved?' },
  { id: 3, type: 'end', label: 'Release' },
]
const edges: Edge[] = [
  { from: 1, to: 2 },
  { from: 2, to: 3, label: 'Yes' },
  { from: 2, to: 1, label: 'Revise' },
]

export default function Diagram() {
  return <Flow nodes={nodes} edges={edges} minimap onSelect={(id) => console.log(id)} />
}
```

Keep `nodes`, `edges`, `data` and `story` outside the component, or in `useMemo` or state. A new array draws the diagram again and resets the zoom.

## Vue

The same component is in `@spirket/flow/vue`. It needs Vue 3.5 or newer.

```vue
<script setup lang="ts">
import { Flow, type Edge, type FlowNode } from '@spirket/flow/vue'
import '@spirket/flow/style.css'

const nodes: FlowNode[] = [
  { id: 1, type: 'start', label: 'Request' },
  { id: 2, type: 'decision', label: 'Approved?' },
  { id: 3, type: 'end', label: 'Release' },
]
const edges: Edge[] = [
  { from: 1, to: 2 },
  { from: 2, to: 3, label: 'Yes' },
  { from: 2, to: 1, label: 'Revise' },
]
const select = (id: string | number) => console.log(id)
</script>

<template>
  <Flow :nodes="nodes" :edges="edges" :minimap="true" @select="select" />
</template>
```

Write true and false options with a colon, such as `:minimap="true"`. To change the diagram, give it a new array.

## Next.js

Use the viewer in a client component when it has a handler such as `onSelect`. Without handlers, a Server Component can also render `Flow` and `OrgChart` with plain data.

```tsx
// app/process/diagram.tsx
'use client'

import { useRouter } from 'next/navigation'
import { Flow } from '@spirket/flow/react'
import '@spirket/flow/style.css'

const nodes = [
  { id: 'request', type: 'start', label: 'Request' },
  { id: 'review', type: 'decision', label: 'Approved?' },
  { id: 'release', type: 'end', label: 'Release' },
] as const
const edges = [
  { from: 'request', to: 'review' },
  { from: 'review', to: 'release', label: 'Yes' },
]

export function Diagram() {
  const router = useRouter()
  return (
    <div style={{ minHeight: 480 }}>
      <Flow nodes={nodes} edges={edges} onSelect={(id) => router.push(`/process/${id}`)} />
    </div>
  )
}
```

The server sends an empty element, and the diagram appears in it when the page has loaded its JavaScript. The `min-height` keeps the page from moving at that moment. Use the same height as `--sf-height`, which is 480px by default.

## Nuxt

Add the stylesheet to the Nuxt config, and use the viewer in any page. It needs no `<ClientOnly>` and no plugin.

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  css: ['@spirket/flow/style.css'],
})
```

```vue
<!-- app/pages/process.vue -->
<script setup lang="ts">
import { Flow } from '@spirket/flow/vue'

const nodes = [
  { id: 'request', type: 'start', label: 'Request' },
  { id: 'review', type: 'decision', label: 'Approved?' },
  { id: 'release', type: 'end', label: 'Release' },
] as const
const edges = [
  { from: 'request', to: 'review' },
  { from: 'review', to: 'release', label: 'Yes' },
]
</script>

<template>
  <div style="min-height: 480px">
    <Flow :nodes="nodes" :edges="edges" @select="(id) => navigateTo(`/process/${id}`)" />
  </div>
</template>
```

The server sends an empty element, and the diagram appears in it when the page has loaded its JavaScript. The `min-height` keeps the page from moving at that moment. Use the same height as `--sf-height`, which is 480px by default.

## JavaScript

`createFlow` draws in an element of the page and returns a viewer.

```js
import { createFlow } from '@spirket/flow'
import '@spirket/flow/style.css'

const viewer = createFlow(document.querySelector('#diagram'), {
  nodes: [
    { id: 'draft', type: 'start', label: 'Draft' },
    { id: 'review', type: 'decision', label: 'Ready?' },
    { id: 'publish', type: 'end', label: 'Publish' },
  ],
  edges: [
    { from: 'draft', to: 'review' },
    { from: 'review', to: 'publish', label: 'Yes' },
    { from: 'review', to: 'draft', label: 'No' },
  ],
  searchable: true,
})

viewer.focus('review')
```

| Method | What it does |
| --- | --- |
| `fit()` | Shows the whole diagram |
| `focus(id)` | Selects a node and moves it to the center |
| `step(index)` | Goes to a step of the story. The first is 0. It doesn't call `onStep` |
| `destroy()` | Removes the diagram. Call it when the view closes |

To change the data, call `destroy` and create a new viewer.

## Data model

A node needs an `id` and a `label`. The ID is a string or a number, and `1` and `'1'` are two different IDs.

| Field | What it is |
| --- | --- |
| `id` | The unique ID of the node |
| `label` | The title on the card |
| `type` | The shape: `process` (default), `start`, `end`, `decision`, `document`, `database` or `person` |
| `detail` | A short second line |
| `avatar` | The address of a picture. Use only addresses you trust, because the browser loads them |
| `color` | Any CSS color for the card |

An edge has `from`, `to` and an optional `label`. Loops, several starts and nodes without an edge all work. The order of the nodes in your array decides their order in each row. A line that goes back or skips rows runs along the side, so in a crowded diagram such lines can overlap.

Labels are always plain text, never HTML. A long label is narrowed to fit its card, so keep the labels of decisions short.

## Organization charts

`OrgChart` takes one list of people. Each person has an `id` and a `name`, and `parentId` is the ID of their manager. Someone without a `parentId` is at the top.

```tsx
import { OrgChart, type Person } from '@spirket/flow/react'

const team: Person[] = [
  { id: 1, name: 'Nora Park', role: 'Director' },
  { id: 2, name: 'Jules Chen', role: 'Product', parentId: 1 },
  { id: 3, name: 'Maya Lee', role: 'Engineering', parentId: 1 },
  { id: 4, name: 'Ari Hill', role: 'Designer', parentId: 2 },
]

export const Team = () => <OrgChart data={team} searchable />
```

```vue
<script setup lang="ts">
import { OrgChart, type Person } from '@spirket/flow/vue'

const team: Person[] = [
  { id: 1, name: 'Nora Park', role: 'Director' },
  { id: 2, name: 'Jules Chen', role: 'Product', parentId: 1 },
  { id: 3, name: 'Maya Lee', role: 'Engineering', parentId: 1 },
  { id: 4, name: 'Ari Hill', role: 'Designer', parentId: 2 },
]
</script>

<template>
  <OrgChart :data="team" :searchable="true" />
</template>
```

In plain JavaScript, give `createFlow` a `data` list in place of `nodes` and `edges`. `role` is the second line, and `avatar` is a picture. Selecting a manager folds or opens everyone under them. Set `collapsible` to `false` for a chart that doesn't fold. Search finds only the people who are visible.

## Story mode

`story` is a list of node IDs in the order you want to show them. Back and Next move from one to the next and highlight the lines that were passed. Repeat an ID to come back to it.

```tsx
<Flow
  nodes={nodes}
  edges={edges}
  story={[1, 2, 1, 2, 3]}
  onStep={(index, id) => console.log(index, id)}
/>
```

`currentStep` is the step to start from, and the first is 0. In Vue, listen with `@step`. An organization chart doesn't fold during a story.

## Viewer options

| Option | Default | What it does |
| --- | --- | --- |
| `direction` | `'vertical'` | `'horizontal'` goes from left to right |
| `theme` | `'light'` | `'dark'` for a dark page |
| `dir` | `'ltr'` | `'rtl'` for the direction of the text and the toolbar |
| `labels` | English | The text of the toolbar |
| `controls` | `true` | The zoom buttons |
| `fitView` | `true` | Shows the whole diagram at the start. With `false` it starts at its real size |
| `minimap` | `false` | A small map in the corner. A click on it moves the view |
| `searchable` | `false` | A search box that goes to the first match |
| `story`, `currentStep` | | The steps of [story mode](#story-mode) |
| `onSelect(id)` | | Runs when someone selects a node. In Vue, `@select` |
| `onStep(index, id)` | | Runs after Back or Next. In Vue, `@step` |

Drag to move, and use the wheel or two fingers to zoom. With the keyboard, Tab goes from card to card, and Enter or Space selects one. When the system asks for reduced motion, the view moves without animation.

## Languages

Set `dir` and `labels` for a diagram in another language. A label you leave out stays in English.

```tsx
const labels = {
  diagram: 'نمودار',
  zoomOut: 'کوچک‌تر',
  fit: 'نمای کامل',
  zoomIn: 'بزرگ‌تر',
  search: 'جست‌وجو',
  back: 'قبلی',
  next: 'بعدی',
}

export const Chart = () => (
  <Flow nodes={nodes} edges={edges} dir="rtl" labels={labels} searchable />
)
```

`diagram` is the name that screen readers say. `zoomOut` and `zoomIn` are the names of the − and + buttons.

## Styling

Change the CSS variables inside your own container. The default height is 480px.

```css
.approval .sf {
  --sf-height: 65vh;
  --sf-font: 'Vazirmatn', sans-serif;
  --sf-bg: #f7fbff;
  --sf-ink: #13223b;
  --sf-card: #fff;
  --sf-line: #587290;
  --sf-accent: #1c48b5;
}
```

## Errors

Flow checks the data before it draws, and throws an error when something is wrong.

| Message | What to fix |
| --- | --- |
| `Duplicate node`, `Duplicate employee` | Two items have the same ID |
| `Unknown endpoint` | An edge points to a node that isn't in `nodes` |
| `Unknown manager` | A `parentId` isn't the ID of anyone in `data` |
| `Cyclic organization` | Someone is their own manager, directly or through others |
| `Unknown story node` | `story` has an ID that isn't in the diagram |
| `Invalid story index` | `currentStep` is outside the story |

In React, an [error boundary](https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary) catches them. To check data before you show it, call `layout`. It needs no browser, so it also works on a server.

```ts
import { layout, organization } from '@spirket/flow'

const { positions, width, height } = layout({ nodes, edges }, 'vertical')
positions.get(1) // { x: 160, y: 100 }

layout(organization(team)) // the same for a list of people
```
