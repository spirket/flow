"use client";
import { createElement, useEffect, useRef } from "react";
import {
  createFlow,
  type Props,
  type FlowProps,
  type OrgProps,
} from "./index.js";
export type * from "./index.js";
function useGraph(props: Props) {
  const el = useRef<HTMLDivElement>(null);
  const handlers = useRef(props);
  useEffect(() => {
    handlers.current = props;
  });
  const graph = "data" in props ? props.data : props.nodes;
  const edges = "edges" in props ? props.edges : undefined;
  const fold = "data" in props ? props.collapsible : undefined;
  const {
    direction,
    dir,
    minimap,
    controls,
    fitView,
    theme,
    story,
    currentStep,
    searchable,
  } = props;
  // An inline object is a new one in every render, but the same text.
  const labels = JSON.stringify(props.labels);
  useEffect(() => {
    const view = createFlow(el.current!, {
      ...props,
      onStep: (i, id) => handlers.current.onStep?.(i, id),
      onSelect: (id) => handlers.current.onSelect?.(id),
    });
    return () => view.destroy();
  }, [
    graph,
    edges,
    fold,
    direction,
    dir,
    minimap,
    controls,
    fitView,
    theme,
    story,
    currentStep,
    searchable,
    labels,
  ]);
  return createElement("div", { ref: el });
}
export function Flow(props: FlowProps) {
  return useGraph(props);
}
export function OrgChart(props: OrgProps) {
  return useGraph(props);
}
