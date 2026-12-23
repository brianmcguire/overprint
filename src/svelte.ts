import type { Component, Snippet } from "svelte";
import type { HTMLButtonAttributes } from "svelte/elements";
import type { SurfaceProps } from "./interop.js";
import type {
  ApprovalPrompt as SolidApprovalPrompt,
  ChatComposer as SolidChatComposer,
  ChatTranscript as SolidChatTranscript,
  ContextMeter as SolidContextMeter,
  EvalMatrix as SolidEvalMatrix,
  NetworkGraph as SolidNetworkGraph,
  ToolCall as SolidToolCall,
  TraceWaterfall as SolidTraceWaterfall,
} from "./solid.js";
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

export type SvelteSurfaceProps = SurfaceProps & {
  children?: Snippet;
};
export type SvelteButtonProps = HTMLButtonAttributes & {
  tone?: "primary" | "quiet" | "outline";
  pending?: boolean;
  children?: Snippet;
};
export type NetworkGraphProps = Parameters<typeof SolidNetworkGraph>[0];
export type TraceWaterfallProps = Parameters<typeof SolidTraceWaterfall>[0];
export type ContextMeterProps = Parameters<typeof SolidContextMeter>[0];
export type EvalMatrixProps = Parameters<typeof SolidEvalMatrix>[0];
export type ChatTranscriptProps = Parameters<typeof SolidChatTranscript>[0];
export type ChatComposerProps = Parameters<typeof SolidChatComposer>[0];
export type ToolCallProps = Parameters<typeof SolidToolCall>[0];
export type ApprovalPromptProps = Parameters<typeof SolidApprovalPrompt>[0];

export declare const Surface: Component<SvelteSurfaceProps>;
export declare const Button: Component<SvelteButtonProps>;
export declare const NetworkGraph: Component<NetworkGraphProps>;
export declare const TraceWaterfall: Component<TraceWaterfallProps>;
export declare const ContextMeter: Component<ContextMeterProps>;
export declare const EvalMatrix: Component<EvalMatrixProps>;
export declare const ChatTranscript: Component<ChatTranscriptProps>;
export declare const ChatComposer: Component<ChatComposerProps>;
export declare const ToolCall: Component<ToolCallProps>;
export declare const ApprovalPrompt: Component<ApprovalPromptProps>;
