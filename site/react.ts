import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { Flow, OrgChart, type Props } from "../src/react.js";
export function mount(host: HTMLElement, p: Props) {
  const root = createRoot(host);
  root.render(
    "data" in p ? createElement(OrgChart, p) : createElement(Flow, p),
  );
  return () => root.unmount();
}
