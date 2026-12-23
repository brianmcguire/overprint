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
} from "@vincentkoc/overprint/vue";
import { defineComponent, h, ref } from "vue";

const edges = [{ from: "a", to: "b" }];
const prompts = ["Lock press", "Hold run"];
const start: ChatMessage[] = [
  {
    role: "agent",
    author: "Quarto",
    text: "Inspect a step, retry the plate check or lock Press B.",
  },
];

export default defineComponent({
  setup() {
    const id = ref("a");
    const retried = ref(false);
    const pending = ref(false);
    const waiting = ref(false);
    const decision = ref<Decision>();
    const messages = ref<ChatMessage[]>(start);
    const onChange = (next: string) => (id.value = next);
    const append = (role: "user" | "agent", text: string) => {
      messages.value = [
        ...messages.value,
        { role, author: role === "user" ? "You" : "Quarto", text },
      ];
    };

    function onSend(text: string) {
      append("user", text);
      if (/hold/i.test(text)) {
        pending.value = true;
        return;
      }
      waiting.value = true;
      decision.value = undefined;
      append("agent", "Ready to lock edition 04. Confirm below.");
    }
    function onStop() {
      pending.value = false;
      append("agent", "Stopped press check.");
    }
    function onRetry() {
      retried.value = true;
      append("agent", "Recovered 4 plates for edition 04.");
    }
    function onDecide(choice: Decision) {
      decision.value = choice;
      append(
        "agent",
        choice === "approved"
          ? "Locked edition 04 on Press B."
          : "Held edition 04.",
      );
    }
    function reset() {
      id.value = "a";
      retried.value = false;
      pending.value = false;
      waiting.value = false;
      decision.value = undefined;
      messages.value = start;
    }

    return () =>
      h(Surface, { theme: "overprint-mono" }, () => {
        const value = id.value;
        const ok = retried.value;
        const spans = [
          {
            id: "a",
            label: "Read",
            start: 0,
            duration: 12,
            state: "done" as const,
          },
          {
            id: "b",
            label: "Write",
            start: 12,
            duration: 31,
            failed: !ok,
            state: ok ? ("done" as const) : ("failed" as const),
          },
        ];
        return [
          h(Button, { onClick: reset }, () => "Restart"),
          h(NetworkGraph, {
            label: "Flow",
            nodes: spans,
            edges,
            value,
            onChange,
          }),
          h(TraceWaterfall, { label: "Time", spans, value, onChange }),
          h(ContextMeter, {
            limit: 100,
            label: "Budget",
            sections: [
              { label: "Output", tokens: value === "a" ? 20 : 40 },
              { label: "Chat", tokens: (messages.value.length - 1) * 5 },
            ],
          }),
          h(EvalMatrix, {
            label: "Scores",
            columns: ["Pass"],
            rows: [{ id: "a", label: "Case", scores: [1] }],
          }),
          h(ChatTranscript, {
            label: "Dispatch log",
            messages: messages.value,
            pending: pending.value,
          }),
          h(ToolCall, {
            name: value === "a" ? "Read folio" : "Queue plates",
            state: pending.value
              ? "running"
              : value === "a" || ok
                ? "done"
                : "error",
            input: value === "a" ? '{"edition":"04"}' : '{"plates":4}',
            output:
              value === "a"
                ? "240 gsm cotton · 180 sheets"
                : ok
                  ? "4 plates aligned"
                  : "Plate registration timed out.",
            onRetry,
          }),
          waiting.value
            ? h(ApprovalPrompt, {
                label: "Lock edition 04 on Press B?",
                detail: "180 sheets · 4 plates",
                decision: decision.value,
                onDecide,
              })
            : null,
          h(ChatComposer, {
            label: "Command Quarto",
            suggestions: prompts,
            pending: pending.value,
            onSend,
            onStop,
          }),
        ];
      });
  },
});
