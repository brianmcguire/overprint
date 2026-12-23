import { dialogTrigger } from "./dialog-trigger";
import { version } from "../package.json";
import {
  lazy,
  Suspense,
  ErrorBoundary,
  createSignal,
  createEffect,
  For,
  Show,
  Match,
  Switch as Cases,
  onCleanup,
} from "solid-js";
import { render } from "solid-js/web";
import { catalog } from "virtual:catalog";
import tokens from "../src/tokens.json";
import {
  Button,
  Icon,
  Row,
  Panel,
  Grid,
  Table,
  Switch,
  CommandPalette,
  type Command,
  type Theme,
  type Density,
} from "../src/core";
import {
  group,
  initialGroup,
  selectGroup,
  setGroup,
  setQuery,
} from "./catalogue-state";
import { Source } from "./source";
import { Stamp } from "./art";
import { Editions } from "./editions";
import { Listening } from "./listening";
import { ContextSurgeon } from "./context-surgeon";
import { Workshop } from "./workshop";
import { Desk, pages } from "./desk";
import { createInbox, InboxDrawer, InboxButton } from "./inbox";
import { createStudio } from "./studio";
import { Dashboard } from "./dashboard";
import { ProofRoom } from "./proof-room";
import { Lab, CaptionStudy } from "./lab";
const Catalogue = lazy(() => import("./catalogue"));
const names = ["Showcase", "Lab", "Admin", "Components", "Tokens", "Guide"];
function Themes() {
  return (
    <div class="themes" role="group" aria-label="Theme">
      <For each={themes}>
        {(t) => (
          <button
            data-id={t}
            aria-pressed={theme() === t}
            onClick={() => setTheme(t)}
          >
            <i />
            {t.slice(10).replace(/^./, (x) => x.toUpperCase())}
          </button>
        )}
      </For>
    </div>
  );
}
const demos = ["Paper Studies", "Side B", "Open Studio", "Context Surgeon"];
const demoRoutes = ["showcase", "records", "workshops", "context"];
const themes = Object.keys(tokens.themes) as Theme[];
// The comparison is URL-only and never overwrites normal preview preferences.
const layout = () => new URLSearchParams(location.search).get("layout");
const compare = layout() === "press" || layout() === "cards";
function storedTheme() {
  const requested = ("overprint-" +
    new URLSearchParams(location.search).get("theme")) as Theme;
  if (themes.includes(requested)) return requested;
  try {
    const t = localStorage.getItem("overprint") as Theme;
    if (themes.includes(t)) return t;
  } catch {}
  return themes[0];
}
const [theme, changeTheme] = createSignal<Theme>(storedTheme());
function setTheme(t: Theme) {
  const url = new URL(location.href);
  if (compare) {
    url.searchParams.set("theme", t.slice(10));
    history.replaceState(null, "", url);
  } else if (url.searchParams.has("theme")) {
    url.searchParams.delete("theme");
    history.replaceState(null, "", url);
  }
  changeTheme(t);
}
function preference(key: string, fallback: boolean) {
  let value = fallback;
  try {
    const raw = localStorage.getItem("overprint-" + key);
    if (raw !== null) value = raw === "true";
  } catch {}
  const [get, set] = createSignal(value);
  return [
    get,
    (next: boolean) => {
      set(next);
      if (compare) return;
      try {
        localStorage.setItem("overprint-" + key, String(next));
      } catch {}
    },
  ] as const;
}
const [compact, storeCompact] = preference("compact", false);
const [editorial, storeEditorial] = preference("editorial", false);
const density = (): Density =>
  compact() ? "compact" : editorial() ? "editorial" : "comfortable";
function chooseDensity(value: Density) {
  storeCompact(value === "compact");
  storeEditorial(value === "editorial");
}
const setCompact = (on: boolean) =>
  chooseDensity(on ? "compact" : "comfortable");
const [reduced, setReduced] = preference("motion-reduced", false);
const [paper, setPaper] = preference("paper", true);
function App() {
  const inbox = createInbox();
  const studio = createStudio(inbox.notify);
  const [press, setPress] = createSignal(layout() === "press");
  function changeLayout(next: boolean) {
    setPress(next);
    const url = new URL(location.href);
    url.searchParams.set("layout", next ? "press" : "cards");
    history.replaceState(null, "", url);
  }
  const [page, setPage] = createSignal(location.hash.slice(1) || "showcase");
  const [commands, setCommands] = createSignal(false);
  const index = () => Math.max(0, demoRoutes.indexOf(page()));
  const showcase = () =>
    !pages.some((n) => n.slug === page() && n.slug !== "showcase");
  createEffect(() => {
    const title = showcase()
      ? demos[index()]
      : pages.find((p) => p.slug === page())?.name;
    document.title = title + " · Overprint";
  });
  const go = (slug: string) => {
    setCommands(false);
    if (page() === slug) focusStart();
    else location.hash = slug;
  };
  let entrance: Animation | undefined;
  const systemMotion = matchMedia("(prefers-reduced-motion: reduce)");
  function cancelMotion() {
    if (reduced() || systemMotion.matches) entrance?.cancel();
  }
  systemMotion.addEventListener("change", cancelMotion);
  onCleanup(() => systemMotion.removeEventListener("change", cancelMotion));
  createEffect(() => {
    document.body.dataset.motion = reduced() ? "reduce" : "system";
    cancelMotion();
  });
  function focusStart() {
    const main = document.querySelector("main");
    main?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    return main;
  }
  function navigate() {
    if (compare) setPress(layout() === "press");
    setCommands(false);
    inbox.setOpen(false);
    studio.setEditing(undefined);
    if (location.hash === "#components") selectGroup(initialGroup());
    else {
      setQuery("");
      if (group() !== "All") setGroup("All");
    }
    setPage(location.hash.slice(1));
    const main = focusStart();
    entrance?.cancel();
    if (main && !reduced() && !systemMotion.matches) {
      entrance = main.animate(
        [
          { opacity: 0.68, transform: "translateY(5px)" },
          { opacity: 1, transform: "none" },
        ],
        {
          duration: parseFloat(
            getComputedStyle(main).getPropertyValue("--op-motion-1"),
          ),
          easing: "cubic-bezier(.2,.75,.25,1)",
        },
      );
    }
  }
  const libraryStart = pages.findIndex((item) => item.slug === "components");
  const actions = (): Command[] => [
    ...pages.slice(0, -1).map(({ slug, name }, i) => ({
      label: name,
      keywords: slug,
      group: i < libraryStart ? "Workspace" : "Library",
      run: () => go(slug),
    })),
    ...demos.map((label, i) => ({
      label,
      group: "Examples",
      run: () => go(demoRoutes[i]),
    })),
    ...(["jobs", "admin"].includes(page())
      ? [{ label: "New job", group: "Actions", run: () => studio.edit() }]
      : []),
    {
      label: "Toggle compact spacing",
      group: "View",
      keywords: "density",
      run: () => setCompact(!compact()),
    },
    {
      label: "Toggle editorial spacing",
      group: "View",
      keywords: "density",
      run: () => chooseDensity(editorial() ? "comfortable" : "editorial"),
    },
    {
      label: "Toggle paper finish",
      group: "View",
      keywords: "grain texture",
      run: () => setPaper(!paper()),
    },
    {
      label: "Toggle reduced motion",
      group: "View",
      keywords: "animations accessibility",
      run: () => setReduced(!reduced()),
    },
    {
      label: "Open notifications",
      group: "Workspace",
      keywords: "inbox preferences offline desktop",
      run: () => inbox.setOpen(true),
    },
    ...themes.map((t) => ({
      label: "Use " + t.slice(10).replace(/^./, (c) => c.toUpperCase()),
      group: "Theme",
      keywords: t === "overprint-night" ? "Tokyo dark" : "",
      run: () => setTheme(t),
    })),
    ...catalog.map((c) => ({
      label: c.name,
      subtitle: c.group,
      group: "Component",
      keywords: c.group,
      run: () => {
        setGroup("All");
        setQuery(c.name);
        if (page() === "components") document.querySelector("main")?.focus();
        else go("components");
        window.scrollTo(0, 0);
      },
    })),
  ];
  function shortcuts(e: KeyboardEvent) {
    if (
      !e.isComposing &&
      !e.altKey &&
      !e.repeat &&
      (e.ctrlKey || e.metaKey) &&
      e.key.toLowerCase() === "k" &&
      !document.querySelector("dialog[open]")
    ) {
      e.preventDefault();
      setCommands(true);
    }
  }
  window.addEventListener("hashchange", navigate);
  window.addEventListener("keydown", shortcuts);
  onCleanup(() => {
    window.removeEventListener("hashchange", navigate);
    window.removeEventListener("keydown", shortcuts);
  });
  createEffect(() => {
    document.documentElement.dataset.theme = theme();
    if (compare) return;
    try {
      localStorage.setItem("overprint", theme());
    } catch {}
  });
  createEffect(() => {
    document.body.classList.toggle("press", press() && !showcase());
    document.body.dataset.finish = paper() ? "paper" : "flat";
    document.body.dataset.density = density();
  });
  return (
    <>
      <a
        href="#main"
        class="skip"
        onClick={(e) => {
          e.preventDefault();
          document.querySelector("main")?.focus();
        }}
      >
        Skip to content
      </a>
      <Show when={!showcase()}>
        <Desk
          page={page()}
          studio={studio}
          notifications={<InboxButton inbox={inbox} />}
          launch={() => setCommands(true)}
          onReselect={focusStart}
          themes={<Themes />}
          comparison={
            <Show when={compare}>
              <div
                class="layout-choice band"
                role="group"
                aria-label="Compare layouts"
              >
                <button
                  aria-pressed={press()}
                  onClick={() => changeLayout(true)}
                >
                  Press
                </button>
                <button
                  aria-pressed={!press()}
                  onClick={() => changeLayout(false)}
                >
                  Cards
                </button>
              </div>
            </Show>
          }
          preferences={
            <div class="op-row">
              <Switch label="Paper" checked={paper()} onChange={setPaper} />
              <Switch
                label="Compact"
                checked={compact()}
                onChange={setCompact}
              />
            </div>
          }
        >
          <Cases
            fallback={
              <Dashboard studio={studio} page={page()} press={press()} />
            }
          >
            <Match when={page() === "lab"}>
              <Lab />
            </Match>
            <Match when={page() === "proof"}>
              <ProofRoom />
            </Match>
            <Match when={page() === "components"}>
              <section class="manual kitchen">
                <div class="bar page-title">
                  <div>
                    <div class="op-meta">
                      Design system / {catalog.length} live examples
                    </div>
                    <h1>
                      Components<span class="period">.</span>
                    </h1>
                  </div>
                  <Row>
                    <a class="op-button" href="#admin">
                      Studio overview <Icon name="arrow" />
                    </a>
                    <a class="op-button" data-tone="primary" href="#lab">
                      Run explorer <Icon name="arrow" />
                    </a>
                  </Row>
                </div>
                <ErrorBoundary
                  fallback={
                    <p role="alert">
                      Couldn’t load the examples. Check your connection and
                      reload.
                    </p>
                  }
                >
                  <Suspense fallback={<p role="status">Loading components…</p>}>
                    <Catalogue />
                  </Suspense>
                </ErrorBoundary>
              </section>
            </Match>
            <Match when={page() === "tokens"}>
              <Tokens />
            </Match>
            <Match when={page() === "guide"}>
              <Guide />
            </Match>
          </Cases>
        </Desk>
      </Show>
      <Show when={showcase()}>
        <header class="mast">
          <div class="bound head">
            <a href="#showcase" class="logo">
              <Stamp />
              Overprint
            </a>
            <nav aria-label="Docs">
              <For each={names}>
                {(n) => (
                  <a
                    aria-current={
                      (
                        n === "Showcase"
                          ? showcase()
                          : page() === n.toLowerCase()
                      )
                        ? "page"
                        : undefined
                    }
                    href={"#" + n.toLowerCase()}
                  >
                    {n}
                  </a>
                )}
              </For>
            </nav>
            <Themes />
          </div>
        </header>
        <main id="main" aria-label={demos[index()]} tabIndex={-1} class="bound">
          <div class="example-bar">
            <button class="jump" {...dialogTrigger(() => setCommands(true))}>
              <Icon name="menu" size={16} />{" "}
              <span class="op-meta">Examples</span>
            </button>
            <nav aria-label="Examples">
              <For each={demos}>
                {(d, i) => (
                  <a
                    href={"#" + demoRoutes[i()]}
                    aria-current={index() === i() ? "page" : undefined}
                  >
                    <small>0{i() + 1}</small> {d}
                  </a>
                )}
              </For>
            </nav>
          </div>
          <Cases
            fallback={
              <>
                <Editions />
                <CaptionStudy />
              </>
            }
          >
            <Match when={page() === "records"}>
              <Listening />
            </Match>
            <Match when={page() === "workshops"}>
              <Workshop />
            </Match>
            <Match when={page() === "context"}>
              <ContextSurgeon />
            </Match>
          </Cases>
        </main>
        <footer class="bound bar">
          <span class="op-meta">
            Overprint / {version.slice(0, version.lastIndexOf("."))}
          </span>
          <Button tone="quiet" {...dialogTrigger(() => setCommands(true))}>
            Jump to…　⌘ / Ctrl K
          </Button>
        </footer>
      </Show>
      <InboxDrawer inbox={inbox} reduced={reduced()} onReduce={setReduced} />
      <Show when={commands()}>
        <CommandPalette
          open
          grouped
          commands={actions()}
          onClose={() => setCommands(false)}
        />
      </Show>
    </>
  );
}

function Tokens() {
  return (
    <section class="manual">
      <h1>
        Foundations<span class="period">.</span>
      </h1>
      <Row>
        <h2>{theme()}</h2>
        <div class="band" role="group" aria-label="Density">
          <For each={["comfortable", "editorial", "compact"] as const}>
            {(value) => (
              <button
                aria-pressed={density() === value}
                onClick={() => chooseDensity(value)}
              >
                {value[0].toUpperCase() + value.slice(1)}
              </button>
            )}
          </For>
        </div>
      </Row>
      <div class="swatches">
        <For each={Object.entries(tokens.themes[theme()].colors)}>
          {([key, value]) => (
            <div>
              <div class="swatch" style={{ background: value }} />
              <div class="bar">
                <strong>{key}</strong>
                <code>{value}</code>
              </div>
            </div>
          )}
        </For>
      </div>
      <h2>Type specimen</h2>
      <For each={tokens.scale.type}>
        {(v, i) => (
          <div class="specimen">
            <code>
              type-{i()} / {v}px
            </code>
            <span style={{ "font-size": v + "px" }}>Aa {v}</span>
          </div>
        )}
      </For>
      <Table
        caption="Scale steps"
        columns={["Scale", "Values"]}
        rows={Object.entries(tokens.scale).map(([name, values]) => [
          name,
          values.join(" · ") + (name === "motion" ? " ms" : " px"),
        ])}
      />
    </section>
  );
}
function Guide() {
  return (
    <section class="manual">
      <h1>
        Get started<span class="period">.</span>
      </h1>
      <Grid>
        <Panel>
          <h2>Native HTML</h2>
          <pre>
            <code>
              {
                '<link rel="stylesheet" href="overprint.css">\n<main class="op overprint-pop">\n  <button class="op-button">Proof</button>\n</main>'
              }
            </code>
          </pre>
          <a href="./native.html">Open CSS-only specimen ↗</a>
        </Panel>
        <Panel>
          <h2>SolidJS</h2>
          <pre>
            <code>
              {
                'import "@vincentkoc/overprint/css"\nimport { Surface, Button } from "@vincentkoc/overprint/solid"\n\nexport const Proof = () => (\n  <Surface theme="overprint-night">\n    <Button>Proof</Button>\n  </Surface>\n)'
              }
            </code>
          </pre>
          <a href="#components">Try the components →</a>
        </Panel>
      </Grid>
      <h2>React, Vue and Svelte</h2>
      <p>
        Install Solid 1.9 and your host library. The three adapters expose
        Surface, Button, the four data views and the four conversation views.
        Each example connects a trace, token budget, tool retry and approval
        prompt in one agent console.
      </p>
      <Source name="React" summary="React 19 example" />
      <Source name="Vue" summary="Vue 3.5 example" />
      <Source name="Svelte" summary="Svelte 5 example" />
      <h2>Offline use and notifications</h2>
      <p>
        Open the bell or search for Notifications with ⌘K. Save the preview
        while online, switch on reduced motion or opt in to desktop alerts.
        Sample jobs and notifications reset on reload.
      </p>
      <h2>House rules</h2>
      <p>
        Let type do the work. Give each view one clear action. Show units beside
        the numbers, use verbs on buttons and keep labels visible. Pair colour
        with a word or shape.
      </p>
      <h2>Compose a view</h2>
      <p>
        Open <a href="#admin">the print studio</a> to create a job, compare
        periods and inspect the queue. Use the print drawer to inspect a record
        without losing the collection. Use the programme for selection, the
        player for a time-bound action and the catalogue for compact spacing.
      </p>
      <h2>Inspect an AI run</h2>
      <p>
        In the <a href="#lab">run explorer</a>, choose a step on the graph or
        timeline. Both views share the selected step ID. Scrub to see which
        calls overlap, then choose a score to inspect the result for that run.
      </p>
      <p>
        Open <a href="#components">Components</a> and choose{" "}
        <strong>AI tools</strong> for the four examples. Expand Source and use
        Copy JSX to take the whole Solid module, including imports and local
        state.
      </p>
      <h2>Keyboard</h2>
      <p>
        Use Tab to move, arrows to change tabs, Escape to dismiss a dialog, and
        ⌘K or Ctrl+K to find a component, jump to a page or change the view. Use
        ↑ and ↓ to choose a command and Enter to run it.
      </p>
    </section>
  );
}
render(() => <App />, document.getElementById("root")!);
