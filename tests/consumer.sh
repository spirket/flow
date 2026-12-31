set -eu
file=$(npm pack --silent --ignore-scripts)
work=$(mktemp -d)
mkdir -p "$work/node_modules/@spirket/flow"
tar xzf "$file" -C "$work/node_modules/@spirket/flow" --strip-components=1
for lib in react vue @types; do ln -s "$PWD/node_modules/$lib" "$work/node_modules/$lib"; done
cat > "$work/demo.mts" <<'TS'
import { layout } from '@spirket/flow'
import { Flow as ReactFlow } from '@spirket/flow/react'
import { OrgChart } from '@spirket/flow/vue'
import { h } from 'vue'
import { createElement } from 'react'
const graph = { nodes: [{ id: 1, label: "Start" }], edges: [] }
layout(graph)
createElement(ReactFlow,graph)
h(OrgChart,{ data:[{ id:1,name:"Yara" }] })
TS
node_modules/.bin/tsc --strict --skipLibCheck --module nodenext --target es2022 "$work/demo.mts"
node "$work/demo.mjs"
