# Working with Overprint

## Choose your entry point

- **Native HTML.** Use the styles in `dist/library/overprint.css`. See [the working specimen](../site/native.html). No JavaScript is required for CSS, layout, native input or disclosure behavior.
- **Solid.** Import from `@vincentkoc/overprint/solid` in a browser application. Supply Solid 1.9 or newer in the 1.x line. The library is already compiled for the DOM. Your bundler still compiles your own JSX. The Solid entry runs in the browser only. Server rendering and hydration of Solid views are outside this version.
- **React, Vue or Svelte.** Import `@vincentkoc/overprint/css` once, then import from `/react`, `/vue` or `/svelte`. Use React and React DOM 19, Vue 3.5 or Svelte 5 (`>=5.16`), plus Solid 1.9 in each case. Each adapter includes native Surface and Button controls, plus NetworkGraph, TraceWaterfall, ContextMeter, EvalMatrix, ChatTranscript, ChatComposer, ToolCall and ApprovalPrompt. All three entries load during server rendering, including Next.js, Nuxt and SvelteKit. Surface and Button render on the server. Each data or conversation view renders an empty container there and mounts in the browser once its module loads, so the server markup hydrates without a mismatch. The React entry is marked `"use client"`. The Svelte entry exposes raw `.svelte` sources under the `svelte` export condition for Vite and SvelteKit alongside precompiled browser and server modules. Replace props and arrays when data changes. In Vue, use `@change`, `@send`, `@stop`, `@retry` and `@decide`. In React and Svelte, pass `onChange`, `onSend`, `onStop`, `onRetry` and `onDecide` (and standard `onclick` on Svelte Button). The preview Guide has complete agent console examples for all three hosts.
- **Local compiler.** Use the command below for an individual TSX module. Output is JavaScript with ESM imports. A bundler resolves them. Typecheck separately with TypeScript, JSX preserve and Solid as the JSX import source.

```sh
npx --no-install overprint solid Card.tsx Card.js
npx --no-install overprint tokens studio.json studio.css
```

Choose new output paths. The CLI refuses to replace an existing file. The same operations are available as `compileSolid(source, filename)` and `compileTokens(document)` from the compiler export.

## Theme a section

Copy [the token document](../src/tokens.json). Retain the scales and clone a theme under a fresh key such as `overprint-lake`. Each role takes a six-digit hex value. Keep every scale ascending and preserve its length. Run the token compiler. Load the generated sheet after the core stylesheet and set `data-theme="overprint-lake"` on the section with class `op`. The bundled theme names also work as classes. Choose one theme per element.

Body text and secondary text use ink and muted. Use edge for control boundaries, rule for decorative dividers and action for interactive emphasis. Use the five spot colours for graphics. Never assume a spot is a legible text colour. Mono has zero chroma. Ink uses charcoal surfaces and blue selection. Night uses a near-black plum ground. Rail, panel and well get progressively lighter. Set ordinary text in neutral ink, reserve lilac and orchid for actions and selection, and use teal and violet to compare two equally important series. Keep illustration and status colours separate. Use primary with on-primary, and selected with on-selected. Existing custom palettes derive these pairs from ink and paper until you set them explicitly.

Set `finish="paper"` on Surface or `data-finish="paper"` on the outer .op element for a fine grain. A local monochrome tile darkens light paper and lifts dark paper. It ignores pointer events and disappears in print and forced colours. Use one paper layer per page. Motion follows the reduced motion preference. The compiler checks text, action pairs and essential boundaries. Check the final composition in the browser as well.

Space, type, radius, layout and depth steps use pixels. Motion uses milliseconds. Reference the scale with `var(--op-space-4)` or `var(--op-motion-0)`. Choose compact density for repeated rows with `data-density="compact"`. Keep the more generous default for touch-heavy views. Use wrapping rows and the responsive grid. An overflowing table should scroll inside its labelled region.

## Size and align a view

Choose one density for a row. The control scale maps steps 0 through 4 to 32, 36, 40, 44 and 52 CSS pixels. These are minimum outer heights, including borders. Let long labels wrap and increase the row height.

| Variant | Comfortable | Compact | Workspace at 780px and below, both densities |
| --- | ---: | ---: | ---: |
| Library button, input or tab | 44 | 32 | Inherit density |
| Cards title action and period group | 44 | 32 | 40 |
| Press title action and period group | 36 | 32 | 40 |
| Toolbar, job filters and graph tools | 36 | 32 | 40 |
| Library panel padding | 20 | 8 | Inherit density |
| Library grid gap | 24 | 8 | Inherit density |

Use a 4px spacing rhythm and a 20px line box for field and button labels. Centre icons on the label line. Count the enclosing frame once for a segmented group. Keep hairlines at 1px. On narrow phones the menu and inbox can use 36px of width while retaining their 40px height.

- Centre example navigation, covers and footers on the 1240px measure (`--op-measure-0`). Reserve 3vw on each side, clamped to 16–48px. Cover text uses a 24–64px inset and a 52px action. The theme group is 44px high, or 40px through 740px.
- Centre the workspace on the 1600px measure (`--op-measure-1`) **after** reserving the rail. Use the same outer gutter for the toolbar and main grid. Compact uses 16px on desktop. At phone widths use 16px for comfortable and 12px for compact. Put metadata above the title row and centre the action on the heading itself.
- From 1200px, use four metric columns. Align the chart and Lab canvas to the first three and start the adjacent panel on the fourth. Centre each sparkline beside its value. In Cards, mark the selected metric with a top rule and give its sparkline the same ink as the main series.
- Use a dashed line for the previous period. For a quieter comparison, set `--op-comparison: var(--op-muted)` on the chart container and use that colour in the legend too. Pair the key and live reading above the plot with the Solid `Chart` prop `legend`. Keep `label` meaningful for assistive technology.
- Keep date labels short. The first and last labels sit at the plot edges. Interior labels follow the actual readings. When a chart grows to fill a row, end the pointer target above the dates.
- Align the first checkbox to the section heading. Apply `op-number` to the header and cells of a numeric column. Put the sort arrow before the label so the last digit stays on the right guide. At small widths let the labelled table scroll independently.

## Compose a workflow

| Need | Start with | Content rule |
| --- | --- | --- |
| Check progress | Metric, Meter, Badge | Include the unit, limit and time window. A missing value gets words. Zero stays zero. |
| Inspect activity | Timeline, Log, Drawer | Give entries a timestamp and outcome. Limit the log to a bounded recent slice. Provide full history separately. |
| Compare quantities | Chart, Sparkline, Heatmap, Table | Plot equally spaced samples. Use a null for missing measurements. Give each point a short label and one shared unit. Set `previous` on each sample to trace a comparison. Use `mode="bar"` for counts. Keep a sparkline beside the number it summarises. Heatmap counts are nonnegative. |
| Browse a collection | Input, Grid, Pagination, Drawer | Label the search field. Preserve filters while inspecting details. Start at page one. |
| Change settings | Field controls, Switch, Notice | State what will change. Use a switch for immediate effects and checkboxes for selections. Describe the recovery action after a failure. |
| Show a command | CommandPalette, Dialog, Button | Offer a visible trigger alongside any shortcut. Restore focus on Escape. Reserve modal dialogs for decisions. |

Write dates with a month name and year. Include a zone for times shared across regions. Keep units beside numbers. Avoid ambiguous abbreviations, clipped identifiers and colour-only warnings. Empty results should explain which filter to change. Pending actions must visibly finish, fail or return to an available state.

Use Button for actions and a link for navigation. Keep stable labels for toggles. Dialog and Drawer are controlled by the caller's open state. Update it in the close handler. Tabs support horizontal arrows, Home and End. Do not hide essential information inside a tooltip. Use the native date input for local dates.

Use `<Table rowHeaders numericColumns={[1, 2]} … />` when the first column names each row and the next two show quantities. Column indexes start at zero. Row names stay visible during horizontal scrolling. Use short names, put units in the heading or caption and explain missing readings. A null cell displays an em dash. Zero stays visible.

## Build a record catalogue

Open `?theme=ink&group=workspace#components` and try **Record club**. Choose **EP** to update the sales total, trend and table together. Under **Find artist**, type *Slipstream* and press Enter to explore the credits for Lattice. Switch to **Matrix** to compare weights. On a phone, **More** opens the full list of destinations.

The six Workspace components use the Solid entry point. Open **Source** below each example for a complete module. Each control works under any theme. The sample sets `data-density="editorial"` locally for 13px table text and 32px controls. Coarse pointers and screens up to 600px get 36px controls. To try this spacing across the preview, choose **Editorial** in Tokens or search for *editorial spacing* with ⌘K or Ctrl+K.

- **AppShell** takes an array of destinations with unique IDs, optional counts and nested children. Update `value` in `onChange` and supply the current view as children. Below 720px of available width the first three destinations appear in the dock.
- **DataTable** keeps the first column as a sticky row header. Render **Identity** with a meaningful label, an optional subtitle and a short avatar mark. Give sortable columns a `sortBy` function returning a number, string or null. Missing values sort last. Mark optional columns `secondary` to let readers reveal them on demand in narrow panels.
- **Combobox** searches labels and keywords. Arrow keys move through results. Enter commits the active choice. Escape closes the list and keeps the previous value. **FilterBar** maps one value per facet key. Use the resulting object to filter your own data and pass the remaining count back as `resultCount`.
- **RelationshipGraph** shows a small undirected network. Supply unique node IDs and one edge per pair. The first edge wins. Unknown endpoints and self-links are skipped. Missing weights default to one. A zero is a measured link and a dash means there is no link. Share `value` and `onChange` with an inspector, or omit both for local selection. The matrix builds one cell per pair when opened.
- **CommandPalette** accepts `grouped` to collect related commands in first-seen order. Subtitles participate in search. Keep a visible trigger for every palette.

Existing tables, directed graphs and ungrouped commands keep their current APIs. Custom theme pickers with an exhaustive list should add `overprint-ink`. Include `editorial` when mapping every density.

## Explore the proof room

Open `?theme=night#proof` or use the command palette to find **Proof room**. Choose 14 or 28 days. Drag across Daily run, or focus it and use the arrow keys, Home and End. **Share** rescales each complete column to 100%. The legend highlights one series without changing totals. The ranked list and the date beside the composer follow the selected day. The intervals cover the full period.

All seven components are available through the Solid entry point, and the four conversation components are also exported by `/react`, `/vue` and `/svelte`. Open `?group=conversation#components` to try **Press console** alongside the individual examples and switch **Source** between Solid, React, Vue and Svelte, or open `?group=charts#components` for the chart modules.

| Component | Host contract |
| --- | --- |
| StackedChart | Use unique series names. Each ordered sample supplies one nonnegative count or null per series. A missing part leaves a gap. The data table retains measured counts, including zero, in both modes. Pass a zero-based `value` with `onChange` to link another view. |
| RankedBars | Keep the input order stable for consistent colours. The chart sorts by current value, includes the previous count in its scale and uses each history for a small trend. |
| RangePlot | Provide low, median and high in ascending order. Each row shares the same limits. A single repeated value centres the marker. |
| ChatTranscript | Append attributed plain-text messages. The log follows new messages until the reader scrolls up. Use `pending` during work and append the complete reply once. |
| ChatComposer | Suggestions fill the draft. Enter submits, Shift + Enter inserts a line and composition events leave text input alone. Return false from `onSend` to keep a draft. Supply `onStop` to cancel pending work. |
| ToolCall | Provide a name, state and plain text for the input and output. Redact sensitive fields in the host. Retry is available only for errors with an `onRetry` handler. |
| ApprovalPrompt | Describe the exact action and target. Use `pending` during review and supply `decision` once resolved. The host must check permissions and bind each decision to the original request. |

Try **Check stock**, then **Send** and **Retry**. The first attempt simulates an unavailable count. Next try **Save proof**, move the chart and choose **Approve once**. The draft keeps the day you requested. **Decline** and **Stop** leave the drafts alone. The assistant uses local sample rules and makes no model calls. Drafts clear when you leave the page.

## Inspect a run

Use `NetworkGraph` with a unique ID and a short label for each node. Edges use `from` and `to` IDs. Directed flows stack vertically in narrow views. A loop switches to Orbit. Select a node with the pointer or arrow keys and expand Connections for the names of its neighbours. Pair `value` with `onChange` to synchronise a graph with an inspector. Use small graphs with readable labels and group large datasets before rendering.

Give a `TraceWaterfall` the same IDs as the graph. Supply start offsets and durations in milliseconds from one origin. Parallel calls can overlap. Use `failed` for an unsuccessful call. The optional `elapsed` prop takes a playback position in milliseconds. Leave it out to show the complete trace.

```tsx
import "@vincentkoc/overprint/css"
import { createSignal } from "solid-js"
import { NetworkGraph, Surface, TraceWaterfall } from "@vincentkoc/overprint/solid"

export default function Run() {
  const [step, select] = createSignal("read")
  const spans = [
    { id: "read", label: "Read", start: 0, duration: 12 },
    { id: "write", label: "Write", start: 12, duration: 87 },
  ]
  return (
    <Surface theme="overprint-night">
      <NetworkGraph label="Caption" nodes={spans} edges={[{ from: "read", to: "write" }]}
        value={step()} onChange={select} />
      <TraceWaterfall label="Timing" spans={spans} value={step()} onChange={select} />
    </Surface>
  )
}
```

- Use `ContextMeter` for a positive token limit and whole, nonnegative section counts. Include reserved output as a separate section. The meter reports overages even when the bar is full.
- Give `EvalMatrix` one score per column, from 0 to 1. A zero score appears as 0%. Use `null` for a skipped evaluation. Arrow keys move between cells. Selection returns a row ID and a zero-based column index.
- Use `FrostPanel` where a short readout overlaps artwork. Blur takes a radius from 0 to 24 pixels and defaults to 10. The panel becomes opaque for reduced transparency, forced colours and print.

Open Lab in the local preview to replay two fictional captioning runs. The AI tools group in Components has a live example of each data view. Choose Source, then Copy JSX. Each example exports a default Solid component with its own imports and state.

## Feedback and offline use

Mount `LiveRegion` with an empty message before the action. Update it with a short result and keep the same information visible. Use polite updates for ordinary work. Reserve `priority="assertive"` for urgent errors. Announce the end of an operation instead of every frame of a progress animation. A pending Button retains its name and disables repeat actions.

Supply `NotificationList` with an array of items containing a numeric ID, label, human-readable time and read flag. `onRead` marks the list read and `onClear` clears it in the caller. The preview keeps 20 notifications in memory. The optional desktop alert uses a generic message. The browser can remember permission, but enabling delivery is a per-tab choice that resets on reload.

The bell in the workspace opens **Notifications**. On localhost or HTTPS, choose **Keep available offline** to store the built preview and fonts. Open the same address after **Ready offline** appears. Only static assets are cached. Edits and notifications last until reload. If browser storage is evicted, go online and enable offline use again. Turn it off to remove the preview cache. Installing the component package does not register a service worker.

Use `motion="reduce"` on a Surface to disable transitions and decorative animation in that region. System reduced motion always wins. The preview offers the same choice in Notifications and in command search. Playback in Lab starts only on request. Pause or scrub to inspect a single step.

## Screen reader walkthrough

Use a real screen reader with the browser and input method your team supports. Record the reader, browser and OS versions, spoken feedback and any focus problems. These are manual checks.

1. From the top of Admin, activate **Skip to content**. Confirm the overview landmark is announced. Collapse the sidebar and check that the icon links retain names.
2. Press ⌘K or Ctrl+K and type NetworkGraph. Listen for the instructions, result count and selected command. Press Escape and verify focus returns to the opener.
3. Create a print job. Enter spaces in the title and leave the field. Confirm the error is associated with it. Save a valid title, then inspect the bell count and notification history.
4. In Lab, select graph nodes and timeline rows with the keyboard. Check the selected step, the expanded connections list, timings and missing scores. Verify that replay does not announce each animation frame.
5. In Components, find LiveRegion and save two revisions. Confirm each result is announced once without stealing focus. Repeat with reduced motion and enlarged text.
6. In Proof room, inspect the selected day by keyboard. Listen to the readings, prompt and decision. Check that the message log announces a completed reply once and that the table gives the original counts in Share mode.

Chromium accessibility tree assertions, contrast rules and keyboard tests complement this walkthrough. They cannot establish what a reader actually speaks or certify conformance.

## Design tools

Build first. The local plugin in `dist/design/` has no network permission. Use Figma Desktop to create an empty local development plugin. Keep its assigned ID and point its manifest at the built `plugin.js` using the settings in `design/manifest.json`. Install Geist Regular and Geist Mono Regular for the design host. Run in a blank local file. Do not publish the library.

The plugin creates separate collections per palette, numeric scales, type styles and nine variable-bound samples. A second run refuses to duplicate collections. The offline harness covers the plugin contract. Confirm font loading, variable binding and layout in the design host before design handoff.

## Agent tools

The [skill](../skills/overprint/SKILL.md) is opt-in. Use the installed `overprint-mcp` executable as a stdio server, or run `node dist/library/mcp.js`. Call `overprint_lookup` with an empty object for the index and a name such as `{"name":"Drawer"}` for the JSX fragment and usage. The interactive catalogue adds signal declarations and imports. The server reads only its bundled catalogue.

## Migration

From 0.1, remove overrides that depended on rounded controls. The radius scale is still available as a token. Busy buttons keep their visible label, so select them by name and check `aria-busy` for progress. Checkbox and Switch reflect the controlled value when changes are deferred or rejected. Update that value when accepting a change. Use the React, Vue and Svelte adapters for the ten listed components.

Existing Chart calls still accept `label`, `unit` and `points`. Values now appear in an expandable table. Replace selectors that depend on the old ordered list. The chart adds a keyboard stop for inspecting a sample with the arrow keys. If your app already binds ⌘K or Ctrl+K, connect that handler to one controlled CommandPalette. The component registers no global shortcut.

For a new consumer, start with one representative page. Load the native stylesheet and scope it under one root. Map local text, surfaces and interactive states to roles. Replace controls one at a time, keeping their event handlers, labels and focus behavior. Compare each theme, keyboard flow and narrow view before removing obsolete CSS. Keep application data, names and integrations inside the consumer.
