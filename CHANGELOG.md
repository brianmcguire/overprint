# Changes

## Unreleased

- Add Context Surgeon to the showcase. Inspect a simulated context window, match source lines to a task, recover missing facts and reject a repair that trades one correct answer for another. Check a separate fact after recovery and compare the cost of the closing passage with the full document. Questions the original cannot answer are excluded from the score.
- Open Conversation in Components to try Press console, a synthetic preflight desk linking a four-step graph, timeline, token budget, evaluation matrix, tool retry, cancellation and operator approval.
- Expose ChatTranscript, ChatComposer, ToolCall and ApprovalPrompt in the React 19, Vue 3.5 and Svelte 5 entries alongside complete agent console examples.
- Track React and Vue host props per key so selection changes and parent renders keep unchanged graph and trace memos cached.
- Add the Svelte 5 entry point (`@vincentkoc/overprint/svelte`) with native Surface and Button components plus SSR-safe NetworkGraph, TraceWaterfall, ContextMeter and EvalMatrix data views. Install Svelte 5 (`>=5.16`) and Solid 1.9 to use it.
- Import the React and Vue entries during server rendering. Surface and Button render on the server, and each data view mounts in the browser after hydration. Previously any import from either entry failed in Node with a client-only API error. Data views now mount when their module resolves. Wait for the element instead of querying it synchronously after the first render.
- Show the Components heading and navigation while examples load. Keep those links usable if the gallery download fails.
- Precompress preview text with Brotli during the build. Browsers can still request gzip or uncompressed text and fonts keep their original bytes.
- Fetch the gallery module immediately on direct Components links, without downloading it on other pages.
- Keep the workspace components out of the initial Lab download and lower the cold page budget to 134 KiB.
- Load the interactive examples and usage notes only on Components. Keep component names searchable everywhere and include all three modules in offline copies.
- Use the example grid directly for the source and demo. Keep the full mobile gallery under 1,200 elements.
- Build the kitchen sink’s sample dialogs, drawers and command list only when opened.
- Avoid a WebKit resize loop when an embedded navigation rail switches to the mobile dock.
- Keep the palette search field stationary in landscape. Find Source above every live example, including tall graphs.
- Keep the More label in the dock’s accessible name, separate decorative initials from graph labels and give narrow matrix headings room to read.
- Open Workspace in Components to try Record club. Filter a fictional catalogue, find an artist by record title and explore their shared credits.
- Explore weighted links with RelationshipGraph. Switch between a network and a table without losing the selected entity.
- Build responsive workspaces with AppShell, nested navigation, a contextual toolbar and a narrow-screen dock.
- Compose searchable facets with counts, removable chips and a clear action in FilterBar.
- Search a controlled list in Combobox with keyboard navigation, keyword matching and an anchored options panel.
- Group commands and search their subtitles. Optional avatars and images use the same Identity component as table cells.
- Add Identity and DataTable for compound rows, sortable values and optional columns that fit the space available.
- Offer Editorial spacing between Compact and Comfortable. Select it in Tokens or search for editorial spacing in the command palette.
- Add Ink, a dark theme with neutral surfaces and blue interaction states, to the library, gallery and design plugin.
- Compress text responses in the local gallery preview so mobile browsers can render Lab and the component catalog sooner.
- Reduce the embedded paper texture from 16.2 to 8.3 KiB while preserving the 128 × 128 pattern.
- Keep text at full contrast throughout the entrance motion for messages, popovers, tables and toasts.
- Lay out the opening kitchen sink examples immediately during group changes. Defer distant examples while keeping headings and controls in document order.
- Preload both local typefaces and combine the four gallery stylesheets into one request.
- Open the preview palette, artwork dialogs, inbox and source status messages on demand. Notification announcements remain available from startup.
- Mount a single workspace navigation for the current screen size and build the mobile menu when it opens.
- Reduced the number of SVG elements in job thumbnails and print illustrations by grouping quarter circles by ink.
- Chat transcripts follow the newest message after layout and preserve the position of readers who scroll up.
- Fit network graphs before first paint so the Lab inspector stays in place on phones.
- Featured the Proof room production chart in the README header and linked the Paper Studies prints to the gallery preview in all eight languages.
- Licensed Overprint under MIT, included third-party notices in the private package and clarified React and Vue support in all eight README editions.
- Heatmaps and waterfalls compute the peak and selected span once per update. Network graphs reuse their layout until orientation or graph inputs change.
- Charts build data tables on first expansion and update only the affected cursor markers. The dashboard now totals both reporting periods in one pass.
- The command palette creates options when opened. The kitchen sink loads code on first use and keeps it available offline.
- Smaller styles and library bundles retain tree shaking for Solid, React and Vue. The token CLI loads the TSX compiler only for Solid builds.
- Compressed all twelve preview images without changing their pixels.
- Kept the small-screen overview controls aligned when selecting recent jobs or filtering to an empty queue.
- Added short transitions for table highlights, sorting, new results, batch controls, popovers, toasts, chart tables and replies. Reduced motion skips these effects.
- Tooltips wait 280 ms on pointer hover, open immediately on focus or activation and dismiss on Escape even before the delay finishes.
- Added a More columns control alongside touch scrolling in narrow print queues. It steps through hidden columns and returns to the start.
- Kept job names visible while panning on phones and stopped columns from shifting during sorting, filtering and paging.
- Made every print queue column sortable. Booked follows calendar order and Status follows the production sequence. The active column shows and announces its direction.
- Kept the print queue still when selecting jobs. Batch actions use the filter row and return keyboard focus after Apply or Cancel.
- Added row headers and numeric columns to Table. Chart tables keep labels in view and numbers intact when you scroll.
- Preserved the full preview width in browsers with hidden scrollbars.
- Kept the kitchen sink toolbar, group buttons and first example aligned when switching between short and scrolling groups.
- Aligned the opening Proof room panels and kept the chart selection beside the composer so the date stays visible on phones.
- Reduced the visual weight of component filters and paired the result count with the search field.
- Placed interior date labels directly under their samples in line, bar and stacked charts.
- Gave the selected metric a leading rule and matched its sparkline to the main series. The chart now fills its row with the comparison in a quieter dashed stroke.
- Reduced the workspace header, clarified the current page and gave mobile search a text label in place of the desktop shortcut.
- Opened up letter spacing on the showcase covers and removed the competing active colour on the Lab link.
- Chart keeps the selected point round, comparison markers square and line weights steady from phone to desktop. Isolated readings remain visible across gaps.
- Softened the paper texture across themes and dialogs to keep small type and fine lines clear.
- Reworked the README around the local Proof room demo, with a gallery banner and seven translations.
- Export standalone terminal, editor and web themes from a source checkout. Install Pop and Night with the shadcn CLI, style a docsify site or present benchmark results with the Marp sample deck.

## 0.3.0 · 16 December 2026

- Fixed keyboard inspection after expanding a reporting period. Both charts now set the slider limit before its value.
- Ranked bars retain the input series colours when the order changes. Legend controls expose both the visible name and reading to assistive technology.
- Opened Proof room from the workspace and command palette. Ask about a selected day, stop work, retry a stock check, or approve a draft tied to that day.
- Added ToolCall and ApprovalPrompt with plain text input and output, retry, pending, approval and decline controls.
- Added ChatTranscript and ChatComposer with suggestions, keyboard submission, multiline drafts and a cancellable pending state.
- Added RangePlot for comparing intervals on a shared axis, including equal and negative readings.
- Added RankedBars for ordered counts, previous markers and inline trends on a shared scale.
- Added StackedChart with keyboard, pointer and touch inspection, a series highlighter, count and share scales, and an exact data table. Four-series legends align in two columns on phones.

## 0.2.1 · 16 December 2026

- Kept disabled control labels legible against their surface, with a dotted boundary and a distinct pending state.
- Aligned example covers, navigation and footers with a shared text inset and a 52px hero action.
- Lab uses the workspace gutters and four-column grid on wide screens. Graph tools follow the toolbar sizes.
- Chart accepts an optional legend in its caption. The dashboard now wraps its key and current reading together without negative margins.
- Wide dashboards align the status panel to the fourth metric and pair chart and status headings on a common center line.
- Metric values and sparklines share a center line and reserve separate space as numbers grow.
- The queue heading aligns with the selection column. Sheet counts and their sort header align on the right in both layouts.
- Segmented controls, switches, search fields, selects and buttons share row heights in Cards and Press.
- The sticky toolbar follows the workspace on ultrawide displays. Titles and actions share a row below the metadata, with stacked controls on phones.
- Added control and measure scales for the web and design samples. Older custom palettes inherit the new sizes.
- Paper grain is lighter on dark surfaces. The three showcases now draw backgrounds, headings and shadows from the active Night palette.
- Night now uses a deep plum ground, neutral type, orchid actions and separate teal and violet chart inks.
- The offline notice leaves the showcase footer and its command button visible at the end of the page.
- Made the run selector and graph controls easier to tap at both densities.
- Short landscape screens keep the command field and close button visible while scrolling results.
- Saved prints and workshop schedules return focus to the button that opened them on touch devices.
- WebKit returns focus to the tapped workspace control when a drawer or palette closes.
- Choosing the current page in navigation or the command palette returns to the top and focuses the main content.
- Kept menu and inbox buttons at full mobile size in the Press comparison.
- Kept the page behind a drawer or dialog in place during touch scrolling.
- Raised touch field text to at least 16px in forms and job filters, including native selects.
- Enlarged row and page checkboxes and sorting controls in mobile job tables.
- Increased tap areas for navigation, notifications, commands and theme choices in both workspace layouts.
- Widened the Lab link in the mobile navigation without moving it to a separate row.
- Fixed a WebKit resize loop when a graph opens or rotates on a phone.

## 0.2.0 · 16 December 2026

- Added a manual screen reader walkthrough and migration notes for 0.1 consumers.
- The preview derives its version from the package. The component lookup server version is checked against the same manifest.
- Choose Solid, React or Vue under Source in the AI tools group. The guide includes both typed host examples and directions for offline use and alerts.
- Added complete typed React and Vue examples with two linked views, a token budget, a score and a restart button.
- Pending buttons now retain their labels in all three frameworks. A dashed edge and activity mark indicate progress. Added explicit focus, invalid and forced colour states.
- The notification drawer and command palette include a reduced motion preference. Switching it on stops the active page transition.
- Surface accepts motion set to reduce across Solid, React and Vue. System reduced motion still takes precedence.
- Offline readiness checks each file in the active build. A partially evicted copy can be downloaded again.
- Use Notifications to enable or remove an offline copy. The copy includes built examples, typography and the guide. No jobs or notification history are persisted.
- The build generates an offline worker for the preview HTML, scripts, styles and local fonts. It handles only the listed files and keeps navigation preferences out of cache keys.
- Switch and Checkbox now restore the controlled value when a host rejects or defers a change.
- Desktop alerts are opt-in per tab and omit job details. The inbox remains available if browser permission or delivery fails.
- The workspace bell and command palette open a session inbox for job changes and stock deliveries. Clearing it preserves the activity log.
- Added NotificationList with unread labels, bulk read and clear actions and an interactive kitchen sink example.
- The studio now announces job counts and selections, explains blank titles and identifies stock measurements. Meter values stay within the announced range.
- Each page now has a distinct document title and named main landmark. Sidebar controls expose expanded state and keyboard focus stays visible after a skip.
- The palette describes its keys and announces filtered counts. Inputs keep caller descriptions alongside help and errors. Pagination announces the current page and total.
- Added LiveRegion for polite screen reader updates and urgent alerts, with a matching visible revision counter.
- Added the Vue entry point with native slots for Surface and Button plus the four data visualizations. Install Vue 3.5 and Solid 1.9 to use it.
- Added the React entry point with Surface, Button and four data visualizations. Install React 19 and Solid 1.9 to use it.
- The design plugin now generates square samples for every palette.
- Removed pill shapes and rounded panels from the showcase, dashboard and kitchen sink in both densities.
- Switched controls, badges and overlays to square edges. The radius scale is still available for custom artwork.

## 0.1.0 · 16 December 2026

- Set local editor, line ending, formatting and runtime defaults for contributors.
- Added Pop, Mono and Night, the CSS entry point, 37 Solid components and the theme and Solid TSX compilers.
- Added the local Figma bridge, component lookup over stdio, an opt-in skill and a private package smoke test.
- Documented graph and timeline selection, score handling, token reserves and frosted surfaces in the guides.
- Added an interactive caption study to the showcase. Selecting a step changes the text on the frosted print.
- Added Copy JSX to every source panel with keyboard selection when the clipboard is unavailable.
- Generated formatted standalone Solid examples with the stylesheet, imports, state and a scoped Surface for every component.
- NetworkGraph now fits the inner viewport and avoids a narrow strip of horizontal scroll on phones.
- Fixed a missing node position when the entire graph is a single step with a retry loop.
- Added shareable kitchen sink filters, an AI tools group, live counts and a direct link to the run explorer.
- Added a run explorer with linked step selection, timeline playback and evaluation comparisons for two synthetic runs.
- Kept graph nodes and timeline rows discoverable by their visible names and timings in voice control.
- Reduced the strongest EvalMatrix tint to keep high scores legible on dark panels.
- Added EvalMatrix to compare scores and select a case and criterion with the keyboard or pointer.
- Added ContextMeter for token budgets with exact per-section values and a visible over-limit state.
- Added TraceWaterfall for concurrent spans, partial playback, failure states and exact start and end times.
- Added NetworkGraph with directed edges, automatic layers, orbit view, zoom, pan and a keyboard-accessible connection list.
- The Solid build now bundles component modules behind one entry and checks the compiled exports against the kitchen sink.
- Route changes animate only the page, while live metric and chart updates keep their elements and focus.
- Added FrostPanel and a shared frosted backdrop for dialogs, drawers and command search. Reduced transparency uses opaque surfaces.
- Added an opt-in Press and Cards comparison using the same sample jobs and filters. The standard preview keeps its existing layout.
- Added a responsive studio admin example and shared workspace navigation. Compare periods, edit sample print jobs, export filtered rows and record deliveries.
- Added a sparkline and interactive line and bar charts with a comparison series, keyboard inspection, missing values and a data table.
- Added CommandPalette with keyboard navigation, filtering, action groups and focus return. Open it with ⌘K or Ctrl+K in the preview.
- Added a paper finish with deterministic grain, reduced-motion transitions and Tokyo Night treatments for surfaces, selections and actions.
- Compact now reduces panel padding, grid gaps, input height, table rows and catalogue spacing. It remembers your choice and preserves example state.
- The README now points to the address printed by the local preview server.

This first version has no earlier package contract to migrate. See the [adoption guide](docs/guide.md#migration).
