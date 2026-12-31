import test from "node:test";
import assert from "node:assert/strict";
import { layout, organization } from "../dist/index.js";
const nodes = [1, 2, 3, 4].map((id) => ({ id, label: String(id) }));
const edges = [
  { from: 1, to: 2 },
  { from: 2, to: 3 },
  { from: 2, to: 4 },
  { from: 3, to: 2 },
];
for (const direction of ["horizontal", "vertical"] as const)
  test(direction + " branch and loop", () => {
    const { positions: p } = layout({ nodes, edges }, direction);
    const axis = direction === "horizontal" ? "x" : "y";
    assert.ok(p.get(2)![axis] > p.get(1)![axis]);
    assert.equal(p.get(3)![axis], p.get(4)![axis]);
    assert.equal(
      new Set([...p.values()].map((v) => JSON.stringify(v))).size,
      4,
    );
  });
test("cycles and isolated nodes", () =>
  assert.equal(
    layout({
      nodes,
      edges: [
        { from: 1, to: 1 },
        { from: 2, to: 3 },
        { from: 3, to: 2 },
      ],
    }).positions.size,
    4,
  ));
test("empty", () =>
  assert.equal(layout({ nodes: [], edges: [] }).positions.size, 0));
test("reject duplicate", () =>
  assert.throws(
    () => layout({ nodes: [...nodes, ...nodes], edges }),
    /Duplicate/,
  ));
test("reject missing", () =>
  assert.throws(
    () => layout({ nodes, edges: [{ from: 1, to: 0 }] }),
    /endpoint/,
  ));
const team = [
  { id: 1, name: "A" },
  { id: 2, name: "B", parentId: 1 },
  { id: 3, name: "C", parentId: 2 },
];
test("fold descendants", () =>
  assert.equal(organization(team, new Set([1])).nodes.length, 1));
test("unknown parent", () =>
  assert.throws(() => organization(team.slice(1)), /manager/));
test("org cycles", () =>
  assert.throws(
    () => organization([{ id: 1, name: "A", parentId: 1 }]),
    /Cyclic/,
  ));
test("org duplicates", () =>
  assert.throws(() => organization([...team, ...team]), /Duplicate/));
