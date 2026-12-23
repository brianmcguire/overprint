"use client";
import {
  createElement,
  useLayoutEffect,
  useRef,
  type ReactNode,
  type ReactElement,
  type ButtonHTMLAttributes,
} from "react";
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

export function Surface(
  p: SurfaceProps & { children?: ReactNode },
): ReactElement {
  return createElement(
    "div",
    { className: "op", ...surfaceProps(p) },
    p.children,
  );
}
export function Button({
  tone,
  pending,
  children,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: "primary" | "quiet" | "outline";
  pending?: boolean;
}): ReactElement {
  return createElement(
    "button",
    {
      type: "button",
      ...props,
      className: ["op-button", className].filter(Boolean).join(" "),
      "data-tone": tone,
      disabled: props.disabled || pending,
      "aria-busy": pending,
    },
    children,
  );
}
function adapt<P extends object>(load: () => Promise<Component<P>>) {
  return function OverprintView(props: P): ReactElement {
    const host = useRef<HTMLDivElement>(null);
    const client = useRef<ReturnType<typeof mount<P>> | null>(null);
    const latest = useRef(props);
    useLayoutEffect(() => {
      latest.current = props;
      client.current?.update(props);
    });
    useLayoutEffect(() => {
      let live = true;
      // Strict Mode unmounts once before the module resolves. Mount only the
      // surviving instance, with the props from its most recent render.
      load().then((view) => {
        if (live) client.current = mount(host.current!, view, latest.current);
      });
      return () => {
        live = false;
        client.current?.dispose();
        client.current = null;
      };
    }, []);
    return createElement("div", { ref: host });
  };
}
export const NetworkGraph = /* @__PURE__ */ adapt(() =>
  views().then((m) => m.NetworkGraph),
);
export const TraceWaterfall = /* @__PURE__ */ adapt(() =>
  views().then((m) => m.TraceWaterfall),
);
export const ContextMeter = /* @__PURE__ */ adapt(() =>
  views().then((m) => m.ContextMeter),
);
export const EvalMatrix = /* @__PURE__ */ adapt(() =>
  views().then((m) => m.EvalMatrix),
);
export const ChatTranscript = /* @__PURE__ */ adapt(() =>
  views().then((m) => m.ChatTranscript),
);
export const ChatComposer = /* @__PURE__ */ adapt(() =>
  views().then((m) => m.ChatComposer),
);
export const ToolCall = /* @__PURE__ */ adapt(() =>
  views().then((m) => m.ToolCall),
);
export const ApprovalPrompt = /* @__PURE__ */ adapt(() =>
  views().then((m) => m.ApprovalPrompt),
);
