# Spirket Flow

Interactive flowcharts, team trees and step-by-step paths for React, Vue and JavaScript. Written in strict TypeScript with no runtime dependencies.

[Playground](https://spirket.github.io/flow/#play) · [Documentation](https://spirket.github.io/flow/docs/) · [npm](https://www.npmjs.com/package/@spirket/flow) · [GitHub](https://github.com/spirket/flow)

![Request approval flowchart](https://raw.githubusercontent.com/spirket/flow/main/site/flow.png)
![Organization chart in dark mode](https://raw.githubusercontent.com/spirket/flow/main/site/team.png)

## Installation

Choose one command. Import the CSS once in your app. Use React 18+ or Vue 3.5+ for the corresponding entry point. The core works without either framework.

```sh
npm install @spirket/flow
pnpm add @spirket/flow
yarn add @spirket/flow
bun add @spirket/flow
```

## React

Save this as Diagram.tsx. Keep your nodes and edges stable between unrelated renders to preserve the camera. In a server-rendered app mount the viewer inside a client component.

```tsx
'use client'
import { Flow } from '@spirket/flow/react'
import '@spirket/flow/style.css'

const nodes = [
  { id: 1, type: 'start', label: 'Request' },
  { id: 2, type: 'decision', label: 'Approved?' },
  { id: 3, type: 'end', label: 'Release' }
] as const
const edges = [
  { from: 1, to: 2 },
  { from: 2, to: 3, label: 'Yes' },
  { from: 2, to: 1, label: 'Revise' }
]
export default function Diagram() {
  return <Flow nodes={nodes} edges={edges} minimap onSelect={console.log} />
}
```

## Vue

Use a typed setup script. Pass boolean options with v-bind. Replace arrays when changing the graph.

```vue
<script setup lang="ts">
import { Flow } from '@spirket/flow/vue'
import '@spirket/flow/style.css'
const nodes = [
  { id: 1, label: 'Review' },
  { id: 2, label: 'Merge', type: 'end' }
] as const
const edges = [{ from: 1, to: 2 }]
</script>

<template>
  <Flow :nodes="nodes" :edges="edges" :minimap="true" @select="console.log" />
</template>
```

## JavaScript

Create a div with id diagram first. Call destroy when the surrounding view unmounts. Recreate the viewer to replace its data.

```js
import { createFlow } from '@spirket/flow'
import '@spirket/flow/style.css'

const viewer = createFlow(document.getElementById('diagram'), {
  nodes: [{ id: 'a', label: 'Draft' }, { id: 'b', label: 'Review' }],
  edges: [{ from: 'a', to: 'b' }],
  searchable: true
})
viewer.focus('b')
// viewer.fit()
// viewer.destroy()
```

## Data model

Each node needs a unique string or number id and a label. A numeric 1 and a string '1' are distinct. Optional type values are start, process (default), decision, document, database, person and end. Use detail for a short subtitle, avatar for a trusted image URL and color for a CSS fill. Keep decision labels short. Labels are rendered as text.

An edge has from, to and an optional label. Both endpoints must exist. Branches, disconnected components and cycles are supported. Input order determines placement within each layer. Return paths and long connections use an outside lane and can overlap on dense graphs. Use layout(graph, direction) from the root module to access the positions Map, width and height without a DOM.

## Organization charts

Import OrgChart from the same React or Vue entry point. Supply data instead of nodes and edges. A person has an id, name and optional parentId, role and avatar. Omit parentId for roots. Invalid managers, cycles and duplicate IDs throw. Select a manager to fold or expand their direct and indirect reports. Set collapsible to false for a static tree. Search looks at visible labels.

```tsx
import { OrgChart } from '@spirket/flow/react'
const data = [
  { id: 1, name: 'Nora', role: 'Director' },
  { id: 2, name: 'Ari', parentId: 1, role: 'Design' }
]
export const Team = () => <OrgChart data={data} searchable />
```

```vue
<script setup lang="ts">
import { OrgChart } from '@spirket/flow/vue'
const team = [{ id: 1, name: 'Nora' }, { id: 2, name: 'Ari', parentId: 1 }]
</script>
<template><OrgChart :data="team" :searchable="true" /></template>
```

## Story mode

Provide an ordered list of node IDs. Repeat IDs to revisit a decision. currentStep is the zero-based initial index. Back and Next move the camera, highlight traversed edges and call onStep(index, id). In Vue listen with @step. JavaScript viewers expose step(index) for programmatic navigation. Folding is disabled during a story.

```tsx
<Flow nodes={nodes} edges={edges} story={[1, 2, 1, 2, 3]}
  currentStep={0} onStep={(index, id) => console.log(index, id)} />
```

## Viewer options

direction defaults to vertical. Choose horizontal to progress from left to right. dir sets ltr or rtl text and toolbar direction independently. controls and fitView default to true. Disable fitView for native scale on mount. minimap and searchable default to false. onSelect(id) receives each activated node. In Vue use @select.

Drag to pan. Pinch or use the wheel to zoom around the pointer. Click the minimap to recenter. Fit restores the overview. Focus a node and press Enter or Space to activate it. Reduced motion preferences disable camera transitions. Search centers the first visible match.

## Styling

Choose light or dark with theme. Override CSS variables inside your own container. The default height is 480px.

```css
.booking .sf {
  --sf-height: 65vh;
  --sf-bg: #f7fbff;
  --sf-ink: #13223b;
  --sf-card: #fff;
  --sf-line: #587290;
  --sf-accent: #1c48b5;
}
```

## Development

Run docker compose up and open http://localhost:4177. For the full suite use the command below. Browser tests cover the framework adapters and the playground. Size checks bundle each entry separately with the framework external.

```sh
docker compose run --rm dev sh -ec 'npm ci && npx playwright install --with-deps chromium && npm test'
```

MIT © Morteza Negahi
