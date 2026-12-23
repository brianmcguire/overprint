import { createMemo, createSignal, onCleanup, Show } from "solid-js";
import {
  ApprovalPrompt,
  Button,
  ChatComposer,
  ChatTranscript,
  ContextMeter,
  EvalMatrix,
  NetworkGraph,
  Stack,
  ToolCall,
  TraceWaterfall,
  type ChatMessage,
  type Decision,
  type GraphNode,
  type ToolState,
} from "../src/solid";

const edges = [
  { from: "plan", to: "stock", label: "spec" },
  { from: "plan", to: "ink", label: "swatches" },
  { from: "stock", to: "lock", label: "skid" },
  { from: "ink", to: "lock", label: "mix" },
];
const prompts = ["Inspect mix", "Remix inks", "Lock plates"];
const opening: ChatMessage[] = [
  {
    role: "agent",
    author: "Quarto",
    text: "Folio 19 preflight paused on spot inks. Select any step to inspect its tool call, remix the tin or lock Press 02.",
  },
];

export function PressConsole() {
  const [step, setStep] = createSignal("ink");
  const [mixed, setMixed] = createSignal(false);
  const [working, setWorking] = createSignal<string>();
  const [waiting, setWaiting] = createSignal(false);
  const [decision, setDecision] = createSignal<Decision>();
  const [messages, setMessages] = createSignal<ChatMessage[]>(opening);
  let timer: number | undefined;
  onCleanup(() => window.clearTimeout(timer));

  const append = (role: "user" | "agent", text: string) =>
    setMessages((list) => [
      ...list,
      { role, author: role === "user" ? "You" : "Quarto", text },
    ]);

  const lockState = (): GraphNode["state"] =>
    working() === "lock"
      ? "running"
      : decision() === "approved"
        ? "done"
        : decision() === "declined"
          ? "failed"
          : "idle";

  const nodes = createMemo(() => [
    {
      id: "plan",
      label: "Plan folio",
      detail: "16 pages",
      state: "done" as const,
      start: 0,
      duration: 18,
      tool: "Impose quarto",
      input: '{"folio":19,"pages":16,"plates":4}',
      output: "16 pages · 4 plates · Quarto signature",
    },
    {
      id: "stock",
      label: "Check stock",
      detail: "360 sheets",
      state: "done" as const,
      start: 18,
      duration: 28,
      tool: "Count skid",
      input: '{"stock":"240 gsm cotton","needed":320}',
      output: "360 sheets on Skid C · 40 sheets reserve",
    },
    {
      id: "ink",
      label: "Mix inks",
      detail: mixed() ? "0.3 dE" : "1.4 dE drift",
      state:
        working() === "ink"
          ? ("running" as const)
          : mixed()
            ? ("done" as const)
            : ("failed" as const),
      failed: working() !== "ink" && !mixed(),
      start: 18,
      duration: 56,
      tool: "Balance spot ink",
      input: '{"ink":"orchid","target":"Folio 19"}',
      output:
        working() === "ink"
          ? undefined
          : mixed()
            ? "Orchid and charcoal balanced within 0.3 dE."
            : "Orchid spot mix drifted 1.4 dE. Retry to remix from local tin.",
    },
    {
      id: "lock",
      label: "Lock press",
      detail: decision() ?? (waiting() ? "awaiting" : "ready"),
      state: lockState(),
      failed: decision() === "declined",
      start: 74,
      duration: 22,
      tool: "Lock Press 02",
      input: '{"press":"02","sheets":320,"plates":4}',
      output:
        decision() === "approved"
          ? "Press 02 locked for 320 sheets."
          : decision() === "declined"
            ? "Declined. Plates remain unlocked."
            : waiting()
              ? "Waiting for operator approval."
              : "Standby until preflight passes.",
    },
  ]);

  const current = createMemo(
    () => nodes().find((n) => n.id === step()) ?? nodes()[0],
  );
  const toolState = (): ToolState => {
    const item = current();
    if (working() === item.id) return "running";
    // An idle lock has not run yet, so it waits rather than reading as done.
    if (item.id === "lock" && item.state === "idle") return "waiting";
    if (item.id === "lock" && decision() === "declined") return "stopped";
    if (item.state === "failed") return "error";
    return "done";
  };

  function remix() {
    window.clearTimeout(timer);
    setStep("ink");
    setWorking("ink");
    timer = window.setTimeout(() => {
      setWorking(undefined);
      setMixed(true);
      append("agent", "Remixed orchid tin to 0.3 dE. Preflight is clear.");
    }, 360);
  }

  function stageLock() {
    window.clearTimeout(timer);
    setStep("lock");
    setWorking("lock");
    // Drop any earlier approval so a stopped command cannot be decided.
    setWaiting(false);
    setDecision(undefined);
    timer = window.setTimeout(() => {
      setWorking(undefined);
      setWaiting(true);
      append(
        "agent",
        mixed()
          ? "Press 02 is ready. Confirm once to lock all 4 plates."
          : "Warning: ink drift remains 1.4 dE. Confirm or decline Press 02.",
      );
    }, 360);
  }

  function send(text: string) {
    if (working()) return false;
    append("user", text);
    if (/\b(remix|retry|fix)\b/i.test(text)) {
      remix();
      return;
    }
    if (/\b(lock|run|queue|approve)\b/i.test(text)) {
      stageLock();
      return;
    }
    setStep("ink");
    append(
      "agent",
      mixed()
        ? "All preflight checks passed (98% ink balance). Ready to lock Press 02."
        : "Mix inks failed at 1.4 dE. Retry Balance spot ink or choose Remix inks.",
    );
  }

  function stop() {
    window.clearTimeout(timer);
    setWorking(undefined);
    append("agent", "Stopped active press command.");
  }

  function decide(choice: Decision) {
    if (!waiting() || decision()) return;
    setDecision(choice);
    append(
      "agent",
      choice === "approved"
        ? "Approved. Press 02 locked for Folio 19 (320 sheets)."
        : "Declined. Press 02 remains in standby.",
    );
  }

  function reset() {
    window.clearTimeout(timer);
    setStep("ink");
    setMixed(false);
    setWorking(undefined);
    setWaiting(false);
    setDecision(undefined);
    setMessages(opening);
  }

  return (
    <section class="op-panel press-console" aria-label="Press console">
      <div class="bar">
        <div>
          <span class="op-meta">
            Agent console / Solid, React, Vue and Svelte surface
          </span>
          <h2>Press console</h2>
        </div>
        <Button onClick={reset}>Reset run</Button>
      </div>
      <div class="press-console-grid">
        <Stack>
          <NetworkGraph
            label="Dispatch plan"
            nodes={nodes()}
            edges={edges}
            value={step()}
            onChange={setStep}
          />
          <TraceWaterfall
            label="Step timing"
            spans={nodes()}
            value={step()}
            onChange={setStep}
          />
          <div class="press-console-metrics">
            <ContextMeter
              label="Context window"
              limit={2048}
              sections={[
                { label: "System", tokens: 320 },
                { label: "Folio spec", tokens: 460 },
                { label: "Tools", tokens: mixed() ? 420 : 280 },
                { label: "Transcript", tokens: messages().length * 64 },
              ]}
            />
            <EvalMatrix
              label="Preflight checks"
              columns={["Score", "Gate"]}
              rows={[
                { id: "plan", label: "Imposition", scores: [1, 1] },
                { id: "stock", label: "Paper stock", scores: [1, 0.88] },
                {
                  id: "ink",
                  label: "Spot inks",
                  scores: [mixed() ? 0.98 : 0.42, mixed() ? 1 : 0],
                },
              ]}
              onChange={(row) => setStep(row)}
            />
          </div>
        </Stack>
        <Stack>
          <ChatTranscript
            label="Press dispatch log"
            messages={messages()}
            pending={!!working()}
          />
          <ToolCall
            name={current().tool + " · " + current().label}
            state={toolState()}
            input={current().input}
            output={current().output}
            onRetry={remix}
          />
          <Show when={waiting() || decision()}>
            <ApprovalPrompt
              label="Lock Press 02 for Folio 19?"
              detail={
                "320 sheets · 4 plates · " +
                (mixed() ? "0.3 dE verified" : "1.4 dE unverified")
              }
              decision={decision()}
              onDecide={decide}
            />
          </Show>
          <ChatComposer
            label="Command Quarto"
            placeholder="Ask Quarto to remix inks or lock Press 02"
            suggestions={prompts}
            pending={!!working()}
            onSend={send}
            onStop={stop}
          />
        </Stack>
      </div>
    </section>
  );
}
