import {
  organization,
  layout,
  type Graph,
  type Person,
  type Id,
  type Direction,
} from "./layout.js";
export * from "./layout.js";
/** Text of the toolbar, for screen readers too. Anything left out is English. */
export interface Labels {
  diagram?: string;
  zoomOut?: string;
  fit?: string;
  zoomIn?: string;
  search?: string;
  back?: string;
  next?: string;
}
export interface Options {
  direction?: Direction;
  dir?: "ltr" | "rtl";
  minimap?: boolean;
  controls?: boolean;
  searchable?: boolean;
  fitView?: boolean;
  theme?: "light" | "dark";
  labels?: Labels;
  story?: readonly Id[];
  currentStep?: number;
  onStep?: (index: number, id: Id) => void;
  onSelect?: (id: Id) => void;
}
export type FlowProps = Graph & Options;
export type OrgProps = Options & {
  data: readonly Person[];
  collapsible?: boolean;
};
export type Props = FlowProps | OrgProps;
export type Viewer = {
  destroy(): void;
  fit(): void;
  focus(id: Id): void;
  step(index: number): void;
};
const NS = "http://www.w3.org/2000/svg";
let serial = 0;
function svg<T extends keyof SVGElementTagNameMap>(
  tag: T,
  attrs: Record<string, string | number> = {},
  text?: string,
) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  if (text) el.textContent = text;
  return el;
}
export function createFlow(host: HTMLElement, p: Props): Viewer {
  const say = (key: keyof Labels, text: string) => p.labels?.[key] ?? text;
  const root = document.createElement("div"),
    board = svg("svg", {
      class: "sf-board",
      role: "group",
      "aria-label": say("diagram", "Diagram"),
    }),
    scene = svg("g"),
    mini = svg("svg", { class: "sf-mini", "aria-hidden": "true" }),
    lens = svg("rect", { class: "sf-lens" });
  root.className = "sf " + (p.theme ?? "light");
  root.dir = p.dir ?? "ltr";
  root.append(board);
  board.append(scene);
  if (p.minimap) root.append(mini);
  const closed = new Set<Id>(),
    marker = "sf-" + ++serial;
  const graph = () => ("data" in p ? organization(p.data, closed) : p);
  let g = graph(),
    grid = layout(g, p.direction),
    z = 1,
    x = 0,
    y = 0,
    step = p.currentStep ?? 0,
    selected: Id | undefined;
  const story = p.story ?? [];
  if (story.some((id) => !grid.positions.has(id)))
    throw Error("Unknown story node");
  if (
    story.length &&
    (!Number.isInteger(step) || step < 0 || step >= story.length)
  )
    throw Error("Invalid story index");
  const cards = new Map<Id, SVGElement>(),
    routes: SVGElement[] = [];
  const toolbar = document.createElement("div");
  toolbar.className = "sf-tools";
  root.append(toolbar);
  function button(label: string, title: string, action: () => void) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.title = title;
    b.setAttribute("aria-label", title);
    b.onclick = action;
    toolbar.append(b);
    return b;
  }
  function paint(animate = false) {
    scene.style.transition = animate ? "transform .32s ease" : "none";
    scene.style.transform =
      "translate(" + x + "px," + y + "px) scale(" + z + ")";
    lens.setAttribute("x", String(-x / z));
    lens.setAttribute("y", String(-y / z));
    lens.setAttribute("width", String(root.clientWidth / z));
    lens.setAttribute("height", String(root.clientHeight / z));
  }
  function center(cx: number, cy: number, scale: number, animate = false) {
    z = scale;
    x = root.clientWidth / 2 - cx * z;
    y = root.clientHeight / 2 - cy * z;
    paint(animate);
  }
  function fit() {
    center(
      grid.width / 2,
      grid.height / 2,
      Math.min(
        1.3,
        (root.clientWidth || 600) / grid.width,
        (root.clientHeight || 440) / grid.height,
      ),
    );
  }
  function zoom(
    factor: number,
    a = root.clientWidth / 2,
    b = root.clientHeight / 2,
  ) {
    const next = Math.min(5, Math.max(0.02, z * factor));
    x = a - ((a - x) * next) / z;
    y = b - ((b - y) * next) / z;
    z = next;
    paint();
  }
  function mark(id: Id) {
    selected = id;
    for (const [key, c] of cards) c.classList.toggle("sf-active", key === id);
  }
  function focus(id: Id) {
    const pos = grid.positions.get(id);
    if (!pos) return;
    mark(id);
    center(pos.x, pos.y, Math.min(1.12, root.clientWidth / 250), true);
  }
  if (p.controls !== false) {
    button("−", say("zoomOut", "Zoom out"), () => zoom(0.8));
    button(say("fit", "Fit"), say("fit", "Fit diagram"), fit);
    button("+", say("zoomIn", "Zoom in"), () => zoom(1.25));
  }
  if (p.searchable) {
    const input = document.createElement("input");
    input.type = "search";
    input.placeholder = say("search", "Find…");
    input.setAttribute("aria-label", say("search", "Find node"));
    input.oninput = () => {
      const q = input.value.trim().toLowerCase();
      if (!q) return fit();
      const match = g.nodes.find((n) => n.label.toLowerCase().includes(q));
      if (match) focus(match.id);
    };
    toolbar.append(input);
  }
  const status = document.createElement("output");
  let prev: HTMLButtonElement, next: HTMLButtonElement;
  function go(i: number) {
    if (story[i] === undefined) return;
    step = i;
    focus(story[i]!);
    prev.disabled = !i;
    next.disabled = i === story.length - 1;
    status.textContent = i + 1 + " / " + story.length;
    routes.forEach((r, j) =>
      r.classList.toggle(
        "sf-path",
        story
          .slice(0, i)
          .some(
            (id, k) =>
              id === g.edges[j]!.from && story[k + 1] === g.edges[j]!.to,
          ),
      ),
    );
  }
  if (story.length) {
    const move = (d: number) => {
      go(step + d);
      p.onStep?.(step, story[step]!);
    };
    prev = button(say("back", "Back"), say("back", "Previous step"), () =>
      move(-1),
    );
    toolbar.append(status);
    next = button(say("next", "Next"), say("next", "Next step"), () => move(1));
  }
  function draw() {
    cards.clear();
    routes.length = 0;
    mini.replaceChildren();
    scene.replaceChildren();
    const arrow = svg("marker", {
      id: marker,
      markerWidth: 7,
      markerHeight: 7,
      refX: 6,
      refY: 3.5,
      orient: "auto",
    });
    arrow.append(svg("path", { d: "M0 0L7 3.5L0 7Z", fill: "var(--sf-line)" }));
    scene.append(arrow);
    mini.setAttribute("viewBox", "0 0 " + grid.width + " " + grid.height);
    const horizontal = p.direction === "horizontal";
    for (const e of g.edges) {
      const a = grid.positions.get(e.from)!,
        b = grid.positions.get(e.to)!;
      const u = horizontal ? a.x : a.y,
        v = horizontal ? b.x : b.y,
        s = horizontal ? a.y : a.x,
        t = horizontal ? b.y : b.x;
      const gap = horizontal ? 102 : 43,
        pt = (m: number, n: number) => (horizontal ? [m, n] : [n, m]);
      const far = v <= u || v - u > (horizontal ? 273 : 167);
      const mid = (u + v) / 2,
        side = horizontal ? grid.height - 12 : grid.width - 12;
      const points = far
        ? [
            pt(u + gap, s),
            pt(u + gap + 24, s),
            pt(u + gap + 24, side),
            pt(v - gap - 24, side),
            pt(v - gap - 24, t),
            pt(v - gap, t),
          ]
        : [pt(u + gap, s), pt(mid, s), pt(mid, t), pt(v - gap, t)];
      const path = svg("polyline", {
        points: points.join(" "),
        class: "sf-edge",
      });
      if (!("data" in p))
        path.setAttribute("marker-end", "url(#" + marker + ")");
      scene.append(path);
      routes.push(path);
      if (e.label) {
        const [lx, ly] = far
          ? pt(u + gap + 24, (s + side) / 2)
          : pt(mid, (s + t) / 2);
        scene.append(
          svg("text", { x: lx!, y: ly!, class: "sf-label" }, e.label),
        );
      }
    }
    const texts: [SVGTextElement, number][] = [];
    const managers = new Set("data" in p ? p.data.map((n) => n.parentId) : []);
    for (const n of g.nodes) {
      const { x, y } = grid.positions.get(n.id)!,
        kind = n.type ?? "process";
      const canFold =
        "data" in p &&
        p.collapsible !== false &&
        managers.has(n.id) &&
        !story.length;
      const card = svg("g", {
        transform: "translate(" + x + " " + y + ")",
        class: "sf-card sf-" + kind,
        tabindex: 0,
        role: "button",
        "aria-label": n.label + (n.detail ? " " + n.detail : ""),
      });
      const shape =
        kind === "decision"
          ? svg("polygon", { points: "0,-43 102,0 0,43 -102,0" })
          : kind === "document"
            ? svg("path", { d: "M-102 -43H102V35C30 10 -30 60 -102 35Z" })
            : kind === "database"
              ? svg("path", {
                  d: "M-102 -30C-102 -48 102 -48 102 -30V30C102 48 -102 48 -102 30ZM-102 -30C-102 -12 102 -12 102 -30",
                })
              : svg("rect", {
                  x: -102,
                  y: -43,
                  width: 204,
                  height: 86,
                  rx: ["start", "end"].includes(kind) ? 43 : 14,
                });
      if (n.color && CSS.supports("color", n.color)) shape.style.fill = n.color;
      card.append(svg("title", {}, n.label), shape);
      if (n.avatar)
        card.append(
          svg("image", {
            href: n.avatar,
            x: -94,
            y: -17,
            width: 34,
            height: 34,
          }),
        );
      const text = (value: string, dy: number, cls: string) => {
        const el = svg(
          "text",
          { x: n.avatar ? 16 : 0, y: dy, class: cls },
          value,
        );
        texts.push([el, kind === "decision" ? 114 : n.avatar ? 140 : 182]);
        card.append(el);
      };
      text(n.label, n.detail ? -9 : 0, "sf-title");
      if (n.detail) text(n.detail, 13, "sf-detail");
      if (canFold) {
        card.setAttribute("aria-expanded", String(!closed.has(n.id)));
        text(closed.has(n.id) ? "+" : "−", 32, "sf-fold");
      }
      card.onclick = () => {
        mark(n.id);
        if (canFold) {
          if (closed.has(n.id)) closed.delete(n.id);
          else closed.add(n.id);
          g = graph();
          grid = layout(g, p.direction);
          draw();
          fit();
          cards.get(n.id)?.focus({ preventScroll: true });
        }
        p.onSelect?.(n.id);
      };
      card.onkeydown = (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          card.dispatchEvent(new MouseEvent("click"));
        }
      };
      scene.append(card);
      cards.set(n.id, card);
      mini.append(
        svg("rect", {
          x: x - 92,
          y: y - 35,
          width: 184,
          height: 70,
          rx: 14,
          fill: "var(--sf-accent)",
        }),
      );
    }
    // Measure every text before changing one, so that the page lays out once.
    const widths = texts.map(
      ([el]) =>
        el.getComputedTextLength?.() || Array.from(el.textContent!).length * 8,
    );
    texts.forEach(([el, available], i) => {
      if (widths[i]! <= available) return;
      el.setAttribute("textLength", String(available));
      el.setAttribute("lengthAdjust", "spacingAndGlyphs");
    });
    mini.append(lens);
    if (selected !== undefined) mark(selected);
  }
  board.onwheel = (e) => {
    e.preventDefault();
    const rect = board.getBoundingClientRect();
    zoom(
      Math.exp(
        -Math.sign(e.deltaY) * Math.min(0.25, Math.abs(e.deltaY) * 0.003),
      ),
      e.clientX - rect.left,
      e.clientY - rect.top,
    );
  };
  const points = new Map<number, PointerEvent>();
  let moved = false;
  board.onpointerdown = (e) => {
    if (e.button !== 0) return;
    if (!points.size) moved = false;
    points.set(e.pointerId, e);
    (e.target as Element).setPointerCapture(e.pointerId);
  };
  board.onpointermove = (e) => {
    const last = points.get(e.pointerId);
    if (!last) return;
    const dx = e.clientX - last.clientX,
      dy = e.clientY - last.clientY;
    if (!moved && Math.hypot(dx, dy) < 4) return;
    moved = true;
    const other = Array.from(points.values()).find(
      (v) => v.pointerId !== e.pointerId,
    );
    if (other) {
      const dist = (v: PointerEvent) =>
        Math.hypot(v.clientX - other.clientX, v.clientY - other.clientY);
      const r = board.getBoundingClientRect();
      zoom(
        dist(e) / Math.max(1, dist(last)),
        other.clientX - r.left,
        other.clientY - r.top,
      );
    } else {
      x += dx;
      y += dy;
      paint();
    }
    points.set(e.pointerId, e);
  };
  board.onpointerup = board.onpointercancel = (e) => {
    points.delete(e.pointerId);
  };
  board.addEventListener(
    "click",
    (e) => {
      if (moved && e.detail) e.stopPropagation();
    },
    true,
  );
  mini.onclick = (e) => {
    const matrix = mini.getScreenCTM();
    if (!matrix) return;
    const pos = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      matrix.inverse(),
    );
    center(pos.x, pos.y, z, true);
  };
  host.append(root);
  draw();
  function reset() {
    if (story.length) go(step);
    else if (p.fitView !== false) fit();
    else paint();
  }
  const observer = new ResizeObserver(reset);
  observer.observe(root);
  reset();
  return {
    fit,
    focus,
    step: go,
    destroy() {
      observer.disconnect();
      root.remove();
    },
  };
}
