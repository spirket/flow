export type Id = string | number;
export interface FlowNode {
  id: Id;
  label: string;
  type?:
    | "start"
    | "end"
    | "decision"
    | "process"
    | "document"
    | "database"
    | "person";
  detail?: string;
  avatar?: string;
  color?: string;
}
export interface Edge {
  from: Id;
  to: Id;
  label?: string;
}
export interface Person {
  id: Id;
  name: string;
  role?: string;
  parentId?: Id | null;
  avatar?: string;
}
export interface Graph {
  nodes: readonly FlowNode[];
  edges: readonly Edge[];
}
export type Direction = "vertical" | "horizontal";
export function organization(
  data: readonly Person[],
  closed: ReadonlySet<Id> = new Set(),
): Graph {
  const children = new Map<Id, Person[]>(),
    ids = new Set(data.map((p) => p.id));
  if (ids.size !== data.length) throw Error("Duplicate employee");
  for (const p of data)
    if (p.parentId != null) {
      if (!ids.has(p.parentId)) throw Error("Unknown manager");
      const list = children.get(p.parentId) ?? [];
      list.push(p);
      children.set(p.parentId, list);
    }
  const nodes: FlowNode[] = [],
    edges: Edge[] = [];
  let seen = 0;
  function visit(p: Person, visible: boolean) {
    seen++;
    if (visible) {
      nodes.push({
        id: p.id,
        label: p.name,
        type: "person",
        detail: p.role,
        avatar: p.avatar,
      });
      if (p.parentId != null) edges.push({ from: p.parentId, to: p.id });
    }
    for (const child of children.get(p.id) ?? [])
      visit(child, visible && !closed.has(p.id));
  }
  data.filter((p) => p.parentId == null).forEach((p) => visit(p, true));
  if (seen !== data.length) throw Error("Cyclic organization");
  return { nodes, edges };
}
export function layout(
  { nodes, edges }: Graph,
  direction: Direction = "vertical",
) {
  if (nodes.length !== new Set(nodes.map((n) => n.id)).size)
    throw Error("Duplicate node");
  const out = new Map(nodes.map((n) => [n.id, [] as Id[]])),
    incoming = new Set<Id>();
  for (const e of edges) {
    if (!out.has(e.from) || !out.has(e.to)) throw Error("Unknown endpoint");
    out.get(e.from)!.push(e.to);
    incoming.add(e.to);
  }
  // Ignore back edges while ranking. Keep them for routing.
  const seen = new Set<Id>(),
    active = new Set<Id>(),
    order: Id[] = [],
    forward = new Map<Id, Id[]>();
  function walk(id: Id) {
    if (seen.has(id)) return;
    seen.add(id);
    active.add(id);
    const next: Id[] = [];
    forward.set(id, next);
    for (const to of out.get(id)!)
      if (!active.has(to)) {
        next.push(to);
        walk(to);
      }
    active.delete(id);
    order.push(id);
  }
  for (const { id } of nodes) if (!incoming.has(id)) walk(id);
  for (const { id } of nodes) walk(id);
  const ranks = new Map<Id, number>();
  for (const id of order.reverse())
    for (const to of forward.get(id)!)
      ranks.set(to, Math.max(ranks.get(to) ?? 0, (ranks.get(id) ?? 0) + 1));
  const rows: Id[][] = [];
  for (const { id } of nodes) (rows[ranks.get(id) ?? 0] ??= []).push(id);
  const horizontal = direction === "horizontal",
    width = horizontal
      ? rows.length
      : Math.max(0, ...rows.map((r) => r.length)),
    height = horizontal
      ? Math.max(0, ...rows.map((r) => r.length))
      : rows.length;
  const positions = new Map<Id, { x: number; y: number }>();
  rows.forEach((row, i) =>
    row.forEach((id, j) => {
      const col = horizontal ? i : j + (width - row.length) / 2,
        line = horizontal ? j + (height - row.length) / 2 : i;
      positions.set(id, { x: 160 + col * 272, y: 100 + line * 166 });
    }),
  );
  return { positions, width: width * 272 + 48, height: height * 166 + 34 };
}
