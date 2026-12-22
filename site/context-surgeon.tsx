import { createMemo, createSignal, For, Show } from "solid-js";
import { Button, Row } from "../src/core";
import { ContextMeter, EvalMatrix } from "../src/telemetry";
import { scenarios } from "./context-cases";

const labels = [
  "Tool results",
  "Conversation",
  "Documents",
  "Saved memory",
  "System rules",
  "Output reserve",
];
const colours = ["blue", "lilac", "orange", "green", "yellow", "ink"];
const columns = ["Original", "Auto", "Draft"];
const format = (n: number) => n.toLocaleString("en-US");
const capacity = 98304;
const briefCosts = [2304, 4096, 2048, 768];
type Mode = "Full" | "Brief" | "Cut" | "Pin";
type Edit = { mode: Mode; rescue: boolean };
const initial = (): Edit[] =>
  labels.map(() => ({ mode: "Full", rescue: false }));

export function ContextSurgeon() {
  const [scenario, setScenario] = createSignal(0);
  const job = () => scenarios[scenario()];
  const [edits, setEdits] = createSignal(initial());
  const [selected, select] = createSignal(0);
  const [cell, setCell] = createSignal({ row: "0", column: 2 });
  const [previous, setPrevious] = createSignal<Edit[]>();
  const [message, say] = createSignal("Select a colour to inspect its source.");
  function reset() {
    setEdits(initial());
    setPrevious(undefined);
    select(0);
    setCell({ row: "0", column: 2 });
    say("Original context restored.");
  }
  function change(next: Edit[], note: string) {
    setPrevious(edits());
    setEdits(next);
    say(note);
  }
  function edit(i: number, mode: Mode, rescue = false) {
    change(
      edits().map((v, j) => (j === i ? { mode, rescue } : v)),
      rescue
        ? "Restored the answer from " + labels[i] + "."
        : labels[i] + " · " + mode,
    );
  }
  const automatic = (i: number): Mode => (i < 4 ? "Brief" : "Full");
  function compact() {
    const next = edits().map((e, i) =>
      e.mode === "Full" ? { ...e, mode: automatic(i) } : e,
    );
    change(next, "Compacted unpinned sources and checked all five answers.");
    const lost = results().findIndex((row) => !row.scores[2]);
    if (lost >= 0) inspect(lost, 2);
  }
  function inspect(i: number, column = 2) {
    select(i);
    if (i < 5) setCell({ row: String(i), column });
  }
  const current = () => edits()[selected()];
  const rescueCost = (i: number) =>
    Math.ceil(
      (excerpt(i, "Brief", true).length - excerpt(i, "Brief").length) / 4,
    );
  function excerpt(i: number, mode: Mode, rescue = false) {
    const s = job().sources[i];
    if (!s) return "Space reserved for the next response. No input text.";
    if (mode === "Cut") return "";
    if (mode !== "Brief") return s.original;
    if (!rescue) return s.summary;
    if (s.stale) return s.revised!;
    return s.summary + " " + s.answer + ".";
  }
  function draft(i: number) {
    return excerpt(i, edits()[i].mode, edits()[i].rescue);
  }
  function answer(i: number, column: number) {
    const s = job().sources[i];
    const text =
      column === 0
        ? s.original
        : column === 1
          ? excerpt(i, automatic(i))
          : draft(i);
    return text.includes(s.answer)
      ? s.answer
      : s.stale && text.includes(s.stale)
        ? s.stale
        : "Missing";
  }
  function reply(i: number, column: number) {
    const value = answer(i, column);
    return value === "Missing"
      ? "I can’t find that in the context I have."
      : job().sources[i].reply.replace("$", value);
  }
  const results = createMemo(() =>
    job().sources.map((s, i) => ({
      id: String(i),
      label: s.question,
      scores: columns.map((_, j) => Number(answer(i, j) === s.answer)),
    })),
  );
  const score = (column: number) =>
    results().reduce((n, r) => n + r.scores[column], 0);
  const sections = createMemo(() =>
    edits().map(({ mode, rescue }, i) => ({
      label: labels[i],
      tokens:
        mode === "Cut"
          ? 0
          : mode === "Brief"
            ? briefCosts[i] + (rescue ? rescueCost(i) : 0)
            : job().counts[i],
    })),
  );
  const total = () => sections().reduce((n, s) => n + s.tokens, 0);
  const saved = () => job().counts.reduce((a, b) => a + b, 0) - total();
  const slots = createMemo(() => {
    let end = 0;
    const stops = sections().map((s) => (end += s.tokens));
    return Array.from({ length: 384 }, (_, i) =>
      stops.findIndex((v) => v > (i + 0.5) * 256),
    );
  });
  const colour = (i: number) => "var(--op-" + (colours[i] ?? "rule") + ")";
  const index = () => Number(cell().row);
  const missed = () => !results()[index()].scores[2];
  function fix() {
    const i = index();
    if (edits()[i].mode === "Cut") edit(i, "Pin");
    else edit(i, "Brief", true);
    inspect(i);
  }
  return (
    <section class="surgeon">
      <div class="cs-line cs-head">
        <h1>
          Context Surgeon<span class="period">.</span>
        </h1>
        <Row>
          <select
            aria-label="Scenario"
            value={scenario()}
            onChange={(e) => {
              setScenario(Number(e.currentTarget.value));
              reset();
            }}
          >
            <For each={scenarios}>
              {(s, i) => <option value={i()}>{s.name}</option>}
            </For>
          </select>
          <Button tone="primary" onClick={compact}>
            Compact &amp; test
          </Button>
          <Button onClick={reset}>Reset</Button>
        </Row>
      </div>
      <p>
        {job().task} <span class="op-meta">Offline simulation</span>
      </p>
      <button
        type="button"
        class="cs-jump"
        onClick={() => document.getElementById("cs-results")?.focus()}
      >
        Memory test · {score(2)}/5 retained ↓
      </button>
      <div class="cs-grid">
        <section>
          <div class="cs-line cs-rule">
            <h2>Context window</h2>
            <span class="op-meta">
              {((100 * total()) / capacity).toFixed(1)}% allocated
            </span>
          </div>
          <div class="cs-line cs-number">
            <div>
              <strong>{format(total())}</strong> / 98,304 tokens
            </div>
            <span>{format(capacity - total())} free</span>
          </div>
          <div
            class="cs-map"
            aria-hidden="true"
            onClick={(e) => {
              const i = Number((e.target as HTMLElement).dataset.slot);
              if (i >= 0) inspect(i);
            }}
          >
            <For each={slots()}>
              {(i) => (
                <i
                  data-slot={i}
                  title={labels[i] ?? "Free space"}
                  style={{ background: colour(i) }}
                />
              )}
            </For>
          </div>
          <div class="cs-key" role="group" aria-label="Inspect a source">
            <For each={labels}>
              {(label, i) => (
                <button
                  type="button"
                  aria-pressed={selected() === i()}
                  onClick={() => inspect(i())}
                >
                  <i style={{ background: colour(i()) }} />
                  {label}
                  <span>
                    {edits()[i()].mode === "Pin" ? " ◆ " : ""}
                    {format(sections()[i()].tokens)}
                  </span>
                </button>
              )}
            </For>
          </div>
          <div class="cs-line op-help">
            <span>≈ 256 tokens per square</span>
            <span>{format(saved())} reclaimed</span>
          </div>
          <section class="cs-detail">
            <div class="cs-line">
              <strong>{labels[selected()]}</strong>
              <span class="op-meta">
                {selected() >= 4
                  ? "Fixed"
                  : current().mode + (current().rescue ? " + fact" : "")}
              </span>
            </div>
            <p>{draft(selected()) || "Removed from the draft."}</p>
            <Show when={selected() < 4}>
              <Row>
                <For each={["Full", "Brief", "Pin", "Cut"] as const}>
                  {(mode) => (
                    <Button
                      aria-pressed={current().mode === mode}
                      onClick={() => edit(selected(), mode)}
                    >
                      {mode}
                    </Button>
                  )}
                </For>
              </Row>
              <small>
                Pin protects the full source. Brief uses a preset summary.
              </small>
            </Show>
          </section>
          <details>
            <summary>Exact token breakdown</summary>
            <ContextMeter
              label="Allocated tokens"
              sections={sections()}
              limit={capacity}
            />
          </details>
        </section>
        <section>
          <div class="cs-line cs-rule">
            <h2 id="cs-results" tabIndex={-1}>
              Memory retention
            </h2>
            <span class="op-meta" role="status">
              {score(2)} / 5 retained
            </span>
          </div>
          <div class="cs-line cs-number">
            <div>
              <strong>{score(2) * 20}%</strong> in draft
            </div>
            <span>{score(1) * 20}% auto</span>
          </div>
          <EvalMatrix
            label="Five questions · select a result"
            columns={columns}
            rows={results()}
            value={cell()}
            onChange={(id, column) => inspect(Number(id), column)}
          />
          <section class="cs-detail" data-lost={missed()}>
            <div class="cs-line">
              <strong>{results()[index()].label}</strong>
              <span class="op-meta">{missed() ? "Lost" : "Retained"}</span>
            </div>
            <div class="cs-answers">
              <For each={columns}>
                {(name, j) => (
                  <div data-selected={cell().column === j()}>
                    <small>{name}</small>
                    <strong>{answer(index(), j())}</strong>
                  </div>
                )}
              </For>
            </div>
            <p>
              <small>Simulated reply · {columns[cell().column]}</small>
              <br />
              {reply(index(), cell().column)}
            </p>
            <Show when={missed()}>
              <Button tone="primary" onClick={fix}>
                {edits()[index()].mode === "Cut"
                  ? "Restore & pin source"
                  : "Restore fact · +" + rescueCost(index()) + " tokens"}
              </Button>
            </Show>
          </section>
          <p class="op-help">
            Auto shows the default summary. Each test looks for an exact answer
            in its source excerpt. Counts and answers are simulated locally.
          </p>
        </section>
      </div>
      <div class="cs-line cs-foot">
        <span role="status">{message()}</span>
        <Button
          disabled={!previous()}
          onClick={() => {
            setEdits(previous()!);
            setPrevious(undefined);
            say("Last change undone.");
          }}
        >
          Undo
        </Button>
      </div>
    </section>
  );
}
