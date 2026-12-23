import { createMemo, For, Show } from "solid-js";
import { examples, usage } from "virtual:examples";
import { Button, Input, Notice, Panel } from "../src/solid";
import {
  entries,
  group,
  groups,
  query,
  setGroup,
  setQuery,
} from "./catalogue-state";
import { Source } from "./source";
import { PressConsole } from "./press-console";
import { RecordClub } from "./record-club";
export default function Catalogue() {
  const visible = createMemo(() => {
    const term = query().trim().toLowerCase();
    const selected = group();
    return entries.filter(
      (c) =>
        (selected === "All" || c.group === selected) && c.search.includes(term),
    );
  });
  function showGroup(name: string) {
    setQuery("");
    setGroup(name);
  }
  return (
    <>
      <div class="kit-filter">
        <Input
          label="Find a component"
          value={query()}
          type="search"
          placeholder="Search by component or group"
          onInput={(e) => setQuery(e.currentTarget.value)}
        />
        <div class="op-row">
          <span role="status">
            {visible().length} of {entries.length}
          </span>
          <Button
            tone="quiet"
            disabled={!query() && group() === "All"}
            onClick={() => showGroup("All")}
          >
            Clear filters
          </Button>
        </div>
      </div>
      <div class="kit-groups" role="group" aria-label="Component groups">
        <For each={groups}>
          {(name) => (
            <button
              aria-pressed={name === group()}
              onClick={() => showGroup(name)}
            >
              {name}
            </button>
          )}
        </For>
      </div>
      <Show when={group() === "Conversation" && !query()}>
        <PressConsole />
      </Show>
      <Show when={group() === "Workspace" && !query()}>
        <RecordClub />
      </Show>
      <For
        each={visible()}
        fallback={
          <Notice>
            No matching component. Clear the filters to see all examples.
          </Notice>
        }
      >
        {(c) => {
          const Demo = examples[c.i];
          return (
            <article class="example" data-name={c.name}>
              <div>
                <span class="op-meta">
                  {c.group} / {String(c.i + 1).padStart(2, "0")}
                </span>
                <h2>{c.name}</h2>
                <p>{usage[c.i]}</p>
              </div>
              <Source
                name={c.name}
                hosts={c.group === "AI tools" || c.group === "Conversation"}
              />
              <Panel>
                <Demo />
              </Panel>
            </article>
          );
        }}
      </For>
    </>
  );
}
