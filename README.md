![Overprint: 28 days of print production in the Night theme, from Proof room](docs/overprint.jpg)

# Overprint

Build data-rich interfaces with the typography of a print studio.

[![Solid 1.9.x](docs/badges/solid.svg)](docs/guide.md#choose-your-entry-point) [![React 19](docs/badges/react.svg)](site/hosts/react.ts) [![Vue 3.5](docs/badges/vue.svg)](site/hosts/vue.ts) [![Svelte 5](docs/badges/svelte.svg)](site/hosts/svelte.svelte) [![Node.js 22.15+](docs/badges/node.svg)](package.json) [![MIT licence](docs/badges/license.svg)](LICENSE-MIT) [![GitHub Sponsors](docs/badges/sponsor.svg)](https://github.com/sponsors/vincentkoc)

**English** · [简体中文](docs/i18n/README.zh-CN.md) · [日本語](docs/i18n/README.ja.md) · [한국어](docs/i18n/README.ko.md) · [Español](docs/i18n/README.es.md) · [Français](docs/i18n/README.fr.md) · [Deutsch](docs/i18n/README.de.md) · [Русский](docs/i18n/README.ru.md)

Use Overprint with plain HTML and CSS, all 52 SolidJS components, or the ten components available in each React, Vue and Svelte adapter. Geist sets the headlines. Geist Mono lines up the figures. Use the same type and spacing scales for a poster catalogue, a print queue or a trace of parallel tool calls. Switch a single panel to **Night** without changing the rest of the page.

[Integration guide](docs/guide.md) · [Component catalogue](src/catalog.json) · [Themes for other apps](themes/) · [Design brief](docs/spec.md) · [Changes](CHANGELOG.md)

## Try the gallery

From the repository root, use Node.js 22.15+ and npm. The first command downloads dependencies. The build produces the library, design plugin and local gallery.

```sh
npm ci
npm run build
npm run preview
```

Open the printed URL and append `?theme=night#proof`. The demos use fictional data. You don't need an API key or a model.

**Which print category used the most paper?** In **Proof room**, select a day in **Production mix**. The ranking below the chart and the date beside Folio change together. Switch from **Counts** to **Share** to compare the mix on busy and quiet days. Choose **Summarise day** → **Send** to see the total sheet count and the leading category, then **Save proof** → **Send** to review a draft.

Press **⌘K** or **Ctrl+K** to jump between examples, switch themes or toggle **Paper** and **Compact**. In **Components**, open **Source** to see the code. **Tokens** shows the active palette and scales.

Choose **Components → Conversation** for the Press console demo, where a four-step preflight links a graph, timeline, token budget, tool retry and operator approval. Choose **Components → Workspace** for the Record club demo. Try **Ink** and **Editorial** together, filter the sales table and use **Find artist** to open a network of shared credits. [Build your own catalogue](docs/guide.md#build-a-record-catalogue).

## Seven working examples

[![View Paper Studies: Daybreak, Afterimage and Tiled garden](docs/paper-studies.jpg)](docs/previews/showcase.png)

Open a name for the desktop screenshot, or use the last column for the phone view.

| Demo | Try it | Phone |
| --- | --- | --- |
| [Proof room](docs/previews/proof.png) | Choose **Check stock** → **Send** and retry the failed tool call. | [Night](docs/previews/mobile-proof.png) |
| [Print studio](docs/previews/admin.png) | Filter by status, select several jobs and update them together. | [Night](docs/previews/mobile-admin.png) |
| [Run explorer](docs/previews/lab.png) | Replay a captioning run, inspect a step and compare two evaluations. | [Pop](docs/previews/mobile-lab.png) |
| [Paper Studies](docs/previews/showcase.png) | Save a print and filter the collection. | [Pop](docs/previews/mobile-showcase.png) |
| [Side B](docs/previews/records.png) | Play a four-second synthesised track preview. | [Mono](docs/previews/mobile-records.png) |
| [Context Surgeon](docs/previews/context.png) | Choose **Compact & test** to [recover a correction](docs/previews/context-recovery.png). Try [**Focus on task**](docs/previews/context-focus.png) to keep the failed test name. At 5/5, open [**Test answer quality**](docs/previews/context-answer.png) and choose **Test short repair**. See why a 1/2 score hides a lost answer. Make room and choose **Recover & retest**. Then [**Validate fresh question**](docs/previews/context-validation.png) and compare the cost of **Full**. | [Pop](docs/previews/mobile-context.png) |
| [Open Studio](docs/previews/workshops.png) | Filter workshops and add a session to your day. | [Night](docs/previews/mobile-workshops.png) |

<details>
<summary>Compare layouts, export jobs and work offline</summary>

Append `?layout=press&theme=pop#admin` to the preview URL. Switch between **Press** (ruled sections and a grid) and **Cards** (panels and a ring chart). The period, queue and edits stay in place. CSV includes every matching row. Stock deliveries are independent of the queue.

In **Notifications**, choose **Keep available offline**. Wait for **Ready offline**, then reopen the same URL in the same browser. Turn the option off to clear the cached preview. Reloading resets jobs, deliveries, activity, the inbox and desktop alerts. The browser remembers display preferences and may retain notification permission. [Offline behaviour](docs/guide.md#feedback-and-offline-use)

</details>

## Use Overprint in an app

**HTML and CSS.** Copy `dist/library/overprint.css`, both fonts and their licence files together. Load the stylesheet and add `class="op overprint-pop"` to a container. Use `overprint-mono` for greyscale or `overprint-night` for dark plum. The [HTML example](site/native.html) works without JavaScript.

**SolidJS.** Run `npm pack` in this repository. In your app, install the local archive and `solid-js@^1.9`. The Solid entry includes all 52 components, compiled for the browser. This example shows 17 approved proofs out of 24.

```tsx
import "@vincentkoc/overprint/css"
import { Surface, Meter } from "@vincentkoc/overprint/solid"

export function Proofs() {
  return (
    <Surface theme="overprint-night">
      <Meter label="Proofs approved" value={17} max={24} />
    </Surface>
  )
}
```

**React, Vue and Svelte.** Install the same archive and Solid runtime. Import the CSS once. All three adapters expose ten components: `Surface`, `Button`, `NetworkGraph`, `TraceWaterfall`, `ContextMeter`, `EvalMatrix`, `ChatTranscript`, `ChatComposer`, `ToolCall` and `ApprovalPrompt`.

- [React 19 and React DOM 19](site/hosts/react.ts): `@vincentkoc/overprint/react`
- [Vue 3.5](site/hosts/vue.ts): `@vincentkoc/overprint/vue`
- [Svelte 5](site/hosts/svelte.svelte): `@vincentkoc/overprint/svelte`

See the guide for [token and TSX compilers](docs/guide.md#choose-your-entry-point), the [Figma plugin](docs/guide.md#design-tools) and [local component lookup via MCP](docs/guide.md#agent-tools).

## Verify a change

Download Chromium for Playwright, then run the checks. The package test installs the archive locally without publishing it.

```sh
npx playwright install chromium
npm run check
```

The reference images come from macOS. Inspect font rendering differences before updating them. Automated checks don't replace a [screen reader walkthrough](docs/guide.md#screen-reader-walkthrough).

The repository and npm package remain private.

[MIT licence](LICENSE-MIT) · [Third-party notices](NOTICE.md) · [Contributing](CONTRIBUTING.md)
