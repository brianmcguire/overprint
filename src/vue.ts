import {
  defineComponent,
  h,
  onBeforeUnmount,
  onMounted,
  shallowRef,
  watch,
} from "vue";
import type { Component } from "solid-js";
import { mount, surfaceProps, type SurfaceProps } from "./interop.js";
export type { SurfaceProps };
export type {
  ChatMessage,
  Decision,
  EvalRow,
  GraphEdge,
  GraphNode,
  TokenSection,
  ToolState,
  TraceSpan,
} from "./solid.js";

// Solid DOM templates cannot be created on a server. Load the views only when
// a host element mounts so server renderers can import this entry.
const views = () => import("./solid.js");

export const Surface = /* @__PURE__ */ defineComponent<SurfaceProps>(
  (props, { slots }) =>
    () =>
      h("div", { class: "op", ...surfaceProps(props) }, slots.default?.()),
  { props: ["theme", "density", "finish", "motion"] },
);
export const Button = /* @__PURE__ */ defineComponent({
  props: { tone: String, pending: Boolean, disabled: Boolean },
  setup(props, { slots }) {
    return () =>
      h(
        "button",
        {
          type: "button",
          class: "op-button",
          "data-tone": props.tone,
          disabled: props.disabled || props.pending,
          "aria-busy": props.pending,
        },
        slots.default?.(),
      );
  },
});
function adapt<P extends object>(
  load: () => Promise<Component<P>>,
  keys: (keyof P)[],
) {
  return defineComponent<P>(
    (props) => {
      const host = shallowRef<HTMLDivElement>();
      let client: ReturnType<typeof mount<P>> | undefined;
      let live = true;
      // Mounted hooks never run during server rendering.
      onMounted(() =>
        load().then((view) => {
          if (live && host.value)
            client = mount(host.value, view, { ...props });
        }),
      );
      watch(
        () => ({ ...props }),
        (next) => client?.update(next),
        { flush: "post" },
      );
      onBeforeUnmount(() => {
        live = false;
        client?.dispose();
      });
      return () => h("div", { ref: host });
    },
    { props: keys },
  );
}
export const NetworkGraph = /* @__PURE__ */ adapt(
  () => views().then((m) => m.NetworkGraph),
  ["label", "nodes", "edges", "layout", "value", "onChange"],
);
export const TraceWaterfall = /* @__PURE__ */ adapt(
  () => views().then((m) => m.TraceWaterfall),
  ["label", "spans", "value", "onChange", "elapsed"],
);
export const ContextMeter = /* @__PURE__ */ adapt(
  () => views().then((m) => m.ContextMeter),
  ["label", "limit", "sections"],
);
export const EvalMatrix = /* @__PURE__ */ adapt(
  () => views().then((m) => m.EvalMatrix),
  ["label", "rows", "columns", "value", "onChange"],
);
export const ChatTranscript = /* @__PURE__ */ adapt(
  () => views().then((m) => m.ChatTranscript),
  ["label", "messages", "pending"],
);
export const ChatComposer = /* @__PURE__ */ adapt(
  () => views().then((m) => m.ChatComposer),
  ["label", "placeholder", "suggestions", "onSend", "pending", "onStop"],
);
export const ToolCall = /* @__PURE__ */ adapt(
  () => views().then((m) => m.ToolCall),
  ["name", "state", "input", "output", "onRetry"],
);
export const ApprovalPrompt = /* @__PURE__ */ adapt(
  () => views().then((m) => m.ApprovalPrompt),
  ["label", "detail", "decision", "pending", "onDecide"],
);
