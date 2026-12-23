<script lang="ts">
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
  } from "@vincentkoc/overprint/svelte";

  const edges = [{ from: "a", to: "b" }];
  const prompts = ["Lock press", "Hold run"];
  const start: ChatMessage[] = [
    {
      role: "agent",
      author: "Quarto",
      text: "Inspect a step, retry the plate check or lock Press B.",
    },
  ];

  let value = $state("a");
  let retried = $state(false);
  let pending = $state(false);
  let waiting = $state(false);
  let decision = $state<Decision | undefined>(undefined);
  let messages = $state<ChatMessage[]>(start);

  let spans = $derived([
    { id: "a", label: "Read", start: 0, duration: 12, state: "done" as const },
    {
      id: "b",
      label: "Write",
      start: 12,
      duration: 31,
      failed: !retried,
      state: retried ? ("done" as const) : ("failed" as const),
    },
  ]);
  const onChange = (next: string) => (value = next);
  const append = (role: "user" | "agent", text: string) => {
    messages = [
      ...messages,
      { role, author: role === "user" ? "You" : "Quarto", text },
    ];
  };

  function onSend(text: string) {
    append("user", text);
    if (/hold/i.test(text)) {
      pending = true;
      return;
    }
    waiting = true;
    decision = undefined;
    append("agent", "Ready to lock edition 04. Confirm below.");
  }
  function onStop() {
    pending = false;
    append("agent", "Stopped press check.");
  }
  function onRetry() {
    retried = true;
    append("agent", "Recovered 4 plates for edition 04.");
  }
  function onDecide(choice: Decision) {
    decision = choice;
    append(
      "agent",
      choice === "approved"
        ? "Locked edition 04 on Press B."
        : "Held edition 04.",
    );
  }
  function reset() {
    value = "a";
    retried = false;
    pending = false;
    waiting = false;
    decision = undefined;
    messages = start;
  }
</script>

<Surface theme="overprint-mono">
  <Button onclick={reset}>Restart</Button>
  <NetworkGraph label="Flow" nodes={spans} {edges} {value} {onChange} />
  <TraceWaterfall label="Time" {spans} {value} {onChange} />
  <ContextMeter
    limit={100}
    label="Budget"
    sections={[
      { label: "Output", tokens: value === "a" ? 20 : 40 },
      { label: "Chat", tokens: (messages.length - 1) * 5 },
    ]}
  />
  <EvalMatrix
    label="Scores"
    columns={["Pass"]}
    rows={[{ id: "a", label: "Case", scores: [1] }]}
  />
  <ChatTranscript label="Dispatch log" {messages} {pending} />
  <ToolCall
    name={value === "a" ? "Read folio" : "Queue plates"}
    state={pending ? "running" : value === "a" || retried ? "done" : "error"}
    input={value === "a" ? '{"edition":"04"}' : '{"plates":4}'}
    output={value === "a"
      ? "240 gsm cotton · 180 sheets"
      : retried
        ? "4 plates aligned"
        : "Plate registration timed out."}
    {onRetry}
  />
  {#if waiting}
    <ApprovalPrompt
      label="Lock edition 04 on Press B?"
      detail="180 sheets · 4 plates"
      {decision}
      {onDecide}
    />
  {/if}
  <ChatComposer
    label="Command Quarto"
    suggestions={prompts}
    {pending}
    {onSend}
    {onStop}
  />
</Surface>
