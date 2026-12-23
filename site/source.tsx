import { createSignal, For, onCleanup, Show } from "solid-js";
import { Button, Icon } from "../src/core";
type SourceProps = { name: string; hosts?: boolean; summary?: string };
export function Source(p: SourceProps) {
  const [snippets, setSnippets] = createSignal<Record<string, string>>();
  const [status, setStatus] = createSignal<string>();
  async function load() {
    if (snippets()) return;
    setStatus("Loading source…");
    try {
      setSnippets((await import("./sources.js")).default);
    } catch {
      setStatus("Couldn’t load this example. Reload the page to try again.");
    }
  }
  return (
    <details class="kit-code" onToggle={(e) => e.currentTarget.open && load()}>
      <summary>{p.summary ?? "Source"}</summary>
      <Show
        when={snippets()}
        fallback={
          <Show when={status()}>
            <span role="status">{status()}</span>
          </Show>
        }
      >
        {(sources) => <Snippet {...p} sources={sources()} />}
      </Show>
    </details>
  );
}
function Snippet(p: SourceProps & { sources: Record<string, string> }) {
  const [host, choose] = createSignal<"Solid" | "React" | "Vue" | "Svelte">(
    "Solid",
  );
  const code = () => p.sources[host() === "Solid" ? p.name : host()];
  const action = () =>
    host() === "Solid" && !p.summary
      ? "Copy JSX"
      : host() === "Svelte" || p.name === "Svelte"
        ? "Copy Svelte"
        : "Copy TypeScript";
  let block!: HTMLPreElement;
  const [status, setStatus] = createSignal("");
  let timer: number | undefined;
  onCleanup(() => clearTimeout(timer));
  async function copy() {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(code());
      setStatus("Copied");
    } catch {
      block.focus();
      const selection = window.getSelection();
      selection?.selectAllChildren(block);
      setStatus("Press ⌘C or Ctrl+C to copy.");
    }
    if (block.isConnected) timer = window.setTimeout(() => setStatus(""), 3500);
  }
  return (
    <>
      <Show when={p.hosts}>
        <div role="group" aria-label="Example framework" class="op-row">
          <For each={["Solid", "React", "Vue", "Svelte"] as const}>
            {(name) => (
              <Button
                aria-pressed={host() === name}
                onClick={() => {
                  choose(name);
                  setStatus("");
                }}
              >
                {name}
              </Button>
            )}
          </For>
        </div>
        <Show when={host() !== "Solid"}>
          <p class="op-help">
            Linked agent console for {host()} and Solid 1.9. It connects the
            trace, budget, evaluation, chat, tool call and approval views.
          </p>
        </Show>
      </Show>
      <div class="bar">
        <Button onClick={copy} aria-label={action() + " for " + p.name}>
          <Icon name="copy" size={15} /> {action()}
        </Button>
        <span role="status">{status()}</span>
      </div>
      <pre ref={block} tabIndex={0}>
        <code>{code()}</code>
      </pre>
    </>
  );
}
