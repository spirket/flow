import {
  defineComponent,
  h,
  ref,
  watchEffect,
  onMounted,
  onUnmounted,
  type WatchHandle,
} from "vue";
import {
  createFlow,
  type Props,
  type FlowProps,
  type OrgProps,
} from "./index.js";
export type * from "./index.js";
function component<P extends Props>(keys: string[]) {
  return defineComponent(
    (props: P) => {
      const el = ref<HTMLElement>();
      let stop: WatchHandle | undefined;
      onMounted(() => {
        stop = watchEffect(
          (clean) => {
            const view = createFlow(el.value!, props);
            clean(() => view.destroy());
          },
          { flush: "post" },
        );
      });
      onUnmounted(() => stop?.());
      return () => h("div", { ref: el });
    },
    {
      props: [
        ...keys,
        "direction",
        "dir",
        "minimap",
        "controls",
        "searchable",
        "fitView",
        "theme",
        "labels",
        "story",
        "currentStep",
        "onStep",
        "onSelect",
      ] as (keyof P & string)[],
    },
  );
}
export const Flow = component<FlowProps>(["nodes", "edges"]);
export const OrgChart = component<OrgProps>(["data", "collapsible"]);
