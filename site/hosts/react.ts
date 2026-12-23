import "@vincentkoc/overprint/css";
import {
  ApprovalPrompt,
  Button,
  ChatComposer,
  ChatTranscript,
  ContextMeter,
  EvalMatrix,
  NetworkGraph,
  Surface,
  ToolCall,
  TraceWaterfall,
  type ChatMessage,
  type Decision,
} from "@vincentkoc/overprint/react";
import { createElement as h, useState } from "react";

const edges = [{ from: "a", to: "b" }];
const prompts = ["Lock press", "Hold run"];
const start: ChatMessage[] = [
  {
    role: "agent",
    author: "Quarto",
    text: "Inspect a step, retry the plate check or lock Press B.",
  },
];

export default function AgentConsole() {
  const [value, onChange] = useState("a");
  const [retried, setRetried] = useState(false);
  const [pending, setPending] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [decision, setDecision] = useState<Decision | undefined>();
  const [messages, setMessages] = useState<ChatMessage[]>(start);

  const spans = [
    { id: "a", label: "Read", start: 0, duration: 12, state: "done" as const },
    {
      id: "b",
      label: "Write",
      start: 12,
      duration: 31,
      failed: !retried,
      state: retried ? ("done" as const) : ("failed" as const),
    },
  ];
  const append = (role: "user" | "agent", text: string) =>
    setMessages((list) => [
      ...list,
      { role, author: role === "user" ? "You" : "Quarto", text },
    ]);

  function onSend(text: string) {
    append("user", text);
    if (/hold/i.test(text)) {
      setPending(true);
      return;
    }
    setWaiting(true);
    setDecision(undefined);
    append("agent", "Ready to lock edition 04. Confirm below.");
  }
  function onStop() {
    setPending(false);
    append("agent", "Stopped press check.");
  }
  function onRetry() {
    setRetried(true);
    append("agent", "Recovered 4 plates for edition 04.");
  }
  function onDecide(choice: Decision) {
    setDecision(choice);
    append(
      "agent",
      choice === "approved"
        ? "Locked edition 04 on Press B."
        : "Held edition 04.",
    );
  }
  function reset() {
    onChange("a");
    setRetried(false);
    setPending(false);
    setWaiting(false);
    setDecision(undefined);
    setMessages(start);
  }

  return h(
    Surface,
    { theme: "overprint-night" },
    h(Button, { onClick: reset }, "Restart"),
    h(NetworkGraph, { label: "Flow", nodes: spans, edges, value, onChange }),
    h(TraceWaterfall, { label: "Time", spans, value, onChange }),
    h(ContextMeter, {
      limit: 100,
      label: "Budget",
      sections: [
        { label: "Output", tokens: value === "a" ? 20 : 40 },
        { label: "Chat", tokens: (messages.length - 1) * 5 },
      ],
    }),
    h(EvalMatrix, {
      label: "Scores",
      columns: ["Pass"],
      rows: [{ id: "a", label: "Case", scores: [1] }],
    }),
    h(ChatTranscript, { label: "Dispatch log", messages, pending }),
    h(ToolCall, {
      name: value === "a" ? "Read folio" : "Queue plates",
      state: pending ? "running" : value === "a" || retried ? "done" : "error",
      input: value === "a" ? '{"edition":"04"}' : '{"plates":4}',
      output:
        value === "a"
          ? "240 gsm cotton · 180 sheets"
          : retried
            ? "4 plates aligned"
            : "Plate registration timed out.",
      onRetry,
    }),
    waiting
      ? h(ApprovalPrompt, {
          label: "Lock edition 04 on Press B?",
          detail: "180 sheets · 4 plates",
          decision,
          onDecide,
        })
      : null,
    h(ChatComposer, {
      label: "Command Quarto",
      suggestions: prompts,
      pending,
      onSend,
      onStop,
    }),
  );
}
