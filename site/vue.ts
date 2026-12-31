import { createApp, h } from "vue";
import { Flow, OrgChart, type Props } from "../src/vue.js";
export function mount(host: HTMLElement, p: Props) {
  const app = createApp({
    render: () => ("data" in p ? h(OrgChart, p) : h(Flow, p)),
  });
  app.mount(host);
  return () => app.unmount();
}
