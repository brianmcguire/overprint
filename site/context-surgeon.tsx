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
const presets = ["Tight", "Standard", "Roomy", "Full window"];
// Compare original lines with the task, independently of the quiz answers.
function relevantLine(task: string, original: string) {
  const words = (value: string) =>
    new Set(value.toLowerCase().match(/[a-z]{4,}/g));
  const query = words(task);
  return original
    .split("\n")
    .map((line) => ({
      line,
      matches: [...words(line)].filter((w) => query.has(w)),
    }))
    .sort(
      (a, b) =>
        b.matches.length - a.matches.length || a.line.length - b.line.length,
    )[0];
}

type Mode = "Closing" | "Focus" | "Full" | "Brief" | "Cut" | "Pin";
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
  const [tier, setTier] = createSignal(1);
  const [revealed, setRevealed] = createSignal(false);
  const [rolledBack, setRolledBack] = createSignal(false);
  const [recovered, setRecovered] = createSignal("");
  const [message, say] = createSignal("Select a colour to inspect its source.");
  function reset() {
    setTier(1);
    setRevealed(false);
    setRolledBack(false);
    setRecovered("");
    setEdits(initial());
    setPrevious(undefined);
    select(0);
    setCell({ row: "0", column: 2 });
    say("Original context restored.");
  }
  function change(next: Edit[], note: string, before = edits()) {
    setRolledBack(false);
    setRecovered("");
    setPrevious(before);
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
  function inspect(i: number, column = 2) {
    select(i);
    if (i < 5) setCell({ row: String(i), column });
  }
  const current = () => edits()[selected()];
  const focus = createMemo(() =>
    relevantLine(job().task, job().sources[0].original),
  );
  const focusCost = () =>
    Math.ceil(focus().line.length / 4) -
    Math.ceil(job().sources[0].summary.length / 4);
  function focusTask() {
    edit(0, "Focus");
    inspect(0);
  }
  // In each fictional document, the final sentence answers a follow-up
  // outside the five verbatim checks. Preserve the existing summary, too.
  const documentIndex = 2;
  const closingLine = createMemo(() =>
    job()
      .sources[documentIndex].original.split(/(?<=[.!?])\s+/)
      .at(-1)!,
  );
  const closingCost = () => Math.ceil((1 + closingLine().length) / 4);

  // The document supports the short fact and its explanation. The third
  // question has no source evidence, so it never enters the denominator.
  const documentFact = () => job().sources[documentIndex];
  const checkAnswers = (text: string) => [
    text.includes(documentFact().answer),
    text.includes(closingLine()),
  ];
  const answers = createMemo(() => checkAnswers(draft(documentIndex)));
  const hasClosing = () => answers()[1];
  const answerCount = () => answers().filter(Boolean).length;

  function tryRepair(short: boolean) {
    if (edits()[documentIndex].mode !== "Brief") return;
    // A score of 1/2 can hide a swap. Check each answer before committing.
    const proposal = short ? closingLine() : excerpt(documentIndex, "Closing");
    const next = checkAnswers(proposal);
    if (answers().some((passed, i) => passed && !next[i])) {
      setRolledBack(true);
      return;
    }
    if (short || !next.every(Boolean) || total() + closingCost() > target())
      return;
    edit(documentIndex, "Closing");
    inspect(documentIndex);
    say("Restored the closing passage and retested both supported answers.");
  }
  const rescueCost = (i: number) =>
    Math.ceil(
      (excerpt(i, "Brief", true).length - excerpt(i, "Brief").length) / 4,
    );
  function excerpt(i: number, mode: Mode, rescue = false) {
    const s = job().sources[i];
    if (!s) return "Space reserved for the next response. No input text.";
    if (mode === "Cut") return "";
    if (mode === "Closing") return s.summary + " " + closingLine();
    if (mode === "Focus") return focus().line;
    if (mode !== "Brief") return s.original;
    if (!rescue) return s.summary;
    if (s.stale) return s.revised!;
    return s.summary + " " + s.answer + ".";
  }
  function draft(i: number) {
    return excerpt(i, edits()[i].mode, edits()[i].rescue);
  }
  function tokens({ mode, rescue }: Edit, i: number) {
    if (mode === "Cut") return 0;
    if (mode === "Closing") return briefCosts[i] + closingCost();
    if (mode === "Focus") return briefCosts[i] + focusCost();
    if (mode === "Brief") return briefCosts[i] + (rescue ? rescueCost(i) : 0);
    return job().counts[i];
  }
  const allocation = (items: Edit[]) =>
    items.reduce((sum, item, i) => sum + tokens(item, i), 0);
  const shorten = (items: Edit[]) =>
    items.map((e, i) => (e.mode === "Full" ? { ...e, mode: automatic(i) } : e));
  const baseline = shorten(initial());
  // The fixtures identify corrected instructions independently of the quiz.
  const candidates = createMemo(() =>
    job()
      .sources.flatMap((s, i) =>
        automatic(i) === "Brief" && !s.summary.includes(s.answer)
          ? [{ i, correction: !!s.stale, cost: rescueCost(i) }]
          : [],
      )
      .sort(
        (a, b) =>
          Number(b.correction) - Number(a.correction) || a.cost - b.cost,
      ),
  );
  const targets = createMemo(() => {
    const base = allocation(baseline);
    const corrected =
      base +
      candidates()
        .filter((c) => c.correction)
        .reduce((sum, c) => sum + c.cost, 0);
    const all = base + candidates().reduce((sum, c) => sum + c.cost, 0);
    return [base, corrected, all, capacity];
  });
  const target = () => targets()[tier()];
  function plan(items: Edit[], includeChecks: boolean, limit = target()) {
    const next = items.slice();
    let room = limit - allocation(items);
    const restored: number[] = [];
    for (const { i, correction, cost } of candidates()) {
      if (
        (!correction && !includeChecks) ||
        items[i].mode !== "Brief" ||
        items[i].rescue ||
        cost > room
      )
        continue;
      next[i] = { mode: "Brief", rescue: true };
      restored.push(i);
      room -= cost;
    }
    return { next, restored };
  }
  const auto = createMemo(() => plan(baseline, false).next);
  const retry = createMemo(() => plan(edits(), true));
  const suggestion = createMemo(() => {
    const fresh = edits().every((e) => e.mode === "Full" || e.mode === "Pin");
    const next = plan(
      fresh ? shorten(edits()) : edits(),
      !fresh,
      capacity,
    ).next;
    const size = allocation(next);
    const index = targets().findIndex((t) => t >= size);
    return { size, index };
  });
  function recover(compacting: boolean) {
    const start = compacting ? shorten(edits()) : edits();
    const { next, restored } = compacting ? plan(start, false) : retry();
    if (restored.length) {
      const facts = restored.map((i) => {
        const s = job().sources[i];
        return s.stale ? s.stale + " → " + s.answer : s.answer;
      });
      const note =
        (compacting ? "Auto" : "Recovered") +
        " · " +
        facts.join(", ") +
        " (+" +
        (allocation(next) - allocation(start)) +
        " tokens)";
      change(next, "Select a result to compare all three answers.", start);
      setRecovered(note);
      inspect(restored[0]);
    } else if (compacting) {
      change(next, "Compacted unpinned sources and checked all five answers.");
      const lost = results().findIndex((row) => !row.scores[2]);
      if (lost >= 0) inspect(lost, 2);
    }
  }
  function undo() {
    setEdits(previous()!);
    setPrevious(undefined);
    setRolledBack(false);
    setRecovered("");
    say("Last change undone.");
  }
  function sourceText(i: number, column: number) {
    const s = job().sources[i];
    return column === 0
      ? s.original
      : column === 1
        ? excerpt(i, auto()[i].mode, auto()[i].rescue)
        : draft(i);
  }
  // No repair path reads this question. Once revealed, the same question
  // can illustrate the cost of a different excerpt, without counting twice.
  const validationPass = (column: number) =>
    sourceText(documentIndex, column).includes(job().validation.answer);
  const fullCost = () =>
    job().counts[documentIndex] - briefCosts[documentIndex];
  function answer(i: number, column: number) {
    const s = job().sources[i];
    const text = sourceText(i, column);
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
    edits().map((item, i) => ({ label: labels[i], tokens: tokens(item, i) })),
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
  function hint() {
    if (edits().every((e) => e.mode === "Full"))
      return "Compact to keep corrections first. Then try Focus on task.";
    if (total() > target())
      return (
        format(total() - target()) +
        " over target. Shorten a source or raise the target."
      );
    if (edits()[0].mode === "Focus" && score(2) === 5)
      return (
        "All five retained. Matched “" +
        focus().matches.join("” and “") +
        "” in the original line."
      );
    const { restored, next } = retry();
    if (restored.length)
      return (
        "Recover " +
        restored.length +
        (restored.length === 1 ? " answer" : " answers") +
        " for " +
        (allocation(next) - total()) +
        " tokens."
      );
    if (
      candidates().some(
        ({ i }) => edits()[i].mode === "Brief" && !edits()[i].rescue,
      )
    )
      return edits()[0].mode === "Brief" && !edits()[0].rescue
        ? "Try Focus on task or raise the target."
        : "Raise the target to recover more.";
    return score(2) === 5
      ? "All five answers retained."
      : "Select a lost answer to review a cut source.";
  }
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
          <Button tone="primary" onClick={() => recover(true)}>
            Compact &amp; test
          </Button>
          <Button onClick={reset}>Reset</Button>
        </Row>
      </div>
      <p>
        {job().task} <span class="op-meta">Offline simulation</span>
      </p>
      <div class="cs-recovery">
        <div role="status">
          <Show when={recovered()}>
            <strong>{recovered()}</strong>
          </Show>
          <Show when={edits()[0].mode === "Focus"}>
            <strong>
              Task match · {focus().line} ({focusCost()} tokens)
            </strong>
          </Show>
          <span>{hint()}</span>
        </div>
        <Row>
          <label>
            Recovery target
            <select
              value={tier()}
              onChange={(e) => setTier(Number(e.currentTarget.value))}
            >
              <For each={presets}>
                {(name, i) => (
                  <option value={i()}>
                    {name} · {format(targets()[i()])}
                  </option>
                )}
              </For>
            </select>
          </label>
          <Button
            disabled={edits()[0].mode !== "Brief" || edits()[0].rescue}
            onClick={focusTask}
          >
            Focus on task
          </Button>
          <Button
            disabled={!retry().restored.length}
            onClick={() => recover(false)}
          >
            Recover to target
          </Button>
          <Button disabled={!previous()} onClick={undo}>
            {recovered() ? "Undo recovery" : "Undo"}
          </Button>
        </Row>
      </div>
      <div class="cs-suggest">
        <span>
          Suggested target · {presets[suggestion().index]} &nbsp; / &nbsp;{" "}
          {format(suggestion().size)} projected tokens
        </span>
        <Show when={tier() !== suggestion().index}>
          <Button onClick={() => setTier(suggestion().index)}>
            Use {presets[suggestion().index]}
          </Button>
        </Show>
      </div>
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
          <Show when={selected() === documentIndex && hasClosing()}>
            <section
              class="cs-detail cs-validation"
              data-lost={revealed() && !validationPass(2)}
            >
              <div class="cs-line">
                <strong>Fresh question</strong>
                <span class="op-meta" role="status">
                  {revealed()
                    ? validationPass(2)
                      ? "1 / 1 retained"
                      : "0 / 1 retained"
                    : "Untested"}
                </span>
              </div>
              <small>
                This fact was held out of recovery. It has its own score.
              </small>
              <Show
                when={revealed()}
                fallback={
                  <Button onClick={() => setRevealed(true)}>
                    Validate fresh question
                  </Button>
                }
              >
                <p>{job().validation.question}</p>
                <div class="cs-answers">
                  <For each={columns}>
                    {(name, j) => (
                      <div data-selected={j() === 2}>
                        <small>{name}</small>
                        <strong>
                          {validationPass(j())
                            ? job().validation.answer
                            : "Missing"}
                        </strong>
                      </div>
                    )}
                  </For>
                </div>
                <p>
                  Compared with Brief · Closing passage +{closingCost()} tokens
                  · Full document +{format(fullCost())} tokens
                </p>
                <small>
                  {current().mode === "Closing"
                    ? "Choose Full above to compare the same question with the entire document."
                    : "The full document includes the reference. Replaying a revealed question adds no new evidence."}
                </small>
              </Show>
            </section>
          </Show>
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
          <details class="cs-follow">
            <summary>Test answer quality · Documents</summary>
            <section class="cs-detail" data-lost={!hasClosing()}>
              <div class="cs-line">
                <strong>Answer retention · {answerCount()} / 2</strong>
                <span role="status" class="op-meta">
                  {hasClosing() ? "Supported" : "Missing context"}
                </span>
              </div>
              <small>
                Three simulated questions. Only two have answers in the original
                document.
              </small>
              <p>
                <strong>{documentFact().question}</strong>
                <br />
                <small>Draft · </small>
                {reply(documentIndex, 2)}
              </p>
              <div>
                <strong>{job().followUp.question}</strong>
                <p>
                  <small>Original · </small>
                  {job().followUp.reply}
                </p>
                <p>
                  <small>Draft · </small>
                  {hasClosing()
                    ? job().followUp.reply
                    : "I can’t tell from the draft."}
                </p>
              </div>
              <p>
                <strong>{job().followUp.unknown}</strong>
                <br />
                <small>
                  Inconclusive · The original cannot answer this. Excluded from
                  the score.
                </small>
              </p>
              <Show when={edits()[documentIndex].mode === "Closing"}>
                <strong>
                  Retest passed · Both answers survived for +{closingCost()}{" "}
                  tokens.
                </strong>
              </Show>
              <Show when={edits()[documentIndex].mode === "Brief"}>
                <p>
                  <small>Closing passage</small>
                  <br />
                  {closingLine()}
                </p>
                <Show
                  when={rolledBack()}
                  fallback={
                    <Button onClick={() => tryRepair(true)}>
                      Test short repair
                    </Button>
                  }
                >
                  <p role="alert">
                    <strong>Rolled back · Still 1 / 2.</strong> Using only the
                    closing passage answers the follow-up but loses “
                    {documentFact().answer}”. The draft and token count are
                    unchanged.
                  </p>
                </Show>
                <small>Keep both passages · +{closingCost()} tokens</small>
                <Show
                  when={total() + closingCost() <= target()}
                  fallback={
                    <Button onClick={() => setTier(3)}>
                      Make room · Full window
                    </Button>
                  }
                >
                  <Button tone="primary" onClick={() => tryRepair(false)}>
                    Recover &amp; retest
                  </Button>
                </Show>
              </Show>
              <Show when={edits()[documentIndex].mode === "Cut"}>
                <small>
                  The document was cut. Select its result in the matrix to
                  restore it.
                </small>
              </Show>
            </section>
          </details>
          <p class="op-help">
            Focus replaces a tool summary with the original line that shares the
            most task words. Auto uses the original sources and current target.
            Each test looks for an exact answer in its source excerpt. Counts
            and answers are simulated locally.
          </p>
        </section>
      </div>
      <div class="cs-line cs-foot">
        <span role="status">{message()}</span>
      </div>
    </section>
  );
}
