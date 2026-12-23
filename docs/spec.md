# Overprint 0.3 · design and implementation brief

16 December 2026 · target branch main

## Outcome

Design a typographic system for reading, comparing and acting on information. A static document, a SolidJS app and a design file should speak the same visual language. A new consumer should be able to install a local package, swap themes, open a working example and inspect the exact source of each building block.

## Boundaries

- Keep the package private. Never publish packages, a site, assets, design files or releases without separate approval.
- Author every layout, illustration, name, fixture, interaction and example from scratch. Use invented records and generated geometry. Never import private application designs, datasets, screenshots, brand assets, topology, identifiers, URLs or operations. No tracking, device queries, remote fonts or live integrations in the gallery.
- Only the designated colour values and the type choice carry over. Acquire fonts independently from their licensed distribution. Include notices. Inspect staged files and packaged output before each delivery.
- Write small signed commits and fast-forward main after each coherent change. Keep source and generated outputs separate.

## Visual language

Type carries hierarchy. Set large editorial titles against precise labels. Use Geist and Geist Mono, tabular numbers, a four-pixel spacing rhythm, square fields and deliberate hairlines. Reserve emphasis for selection, status, data and illustration. Preserve breathing room around the primary action. A label or shape must carry every meaning assigned to colour. Keep decorative geometry out of the accessibility tree.

| Theme | Intent | Identity |
| --- | --- | --- |
| overprint-pop | Default paper and ink with five flat spot colours | #fafafa #1f1f1f #d9a2fb #ffe500 #2457f5 #ff6b0a #05cf6b |
| overprint-mono | Strict achromatic treatment including illustrations, charts, focus and controls | Every rendered colour has equal RGB channels |
| overprint-night | Ink plum, soft neutral type and orchid interaction states | #100d16 #1b1722 #f4f0f5 #d3a4ff #dfbbfb #8c609f #85cdc7 #c59ce7 |
| overprint-ink | Neutral charcoal surfaces, powder blue selection and bright data inks | #171717 #222222 #f6f6f6 #a9caff #b2cdff |

Support scoped themes, comfortable, compact and editorial density, fluid layouts, keyboard operation, visible focus, reduced motion and forced colours. Human labels, units, full dates, missing readings and zeroes must stay distinct. Use short verb-led actions. State what failed and give a next action.

## System contract

1. One token source owns semantic roles, type, spacing, radii, motion, depth and layout. A deterministic CLI validates themes, contrast and mono, and emits scoped CSS, machine-readable tokens and design-tool inputs. Support consumer-authored themes with actionable errors. Never rewrite source during a build.
2. Ship private, versioned, installable outputs. Native HTML and CSS stand alone. SolidJS consumers get typed, reactive components, compiled by the official Solid JSX transform with the runtime external. Provide a compiler entry for a consumer TSX file, and exercise a real downstream build. No framework dependency for the CSS path.
3. Build reusable controls, field labels and help, selection, navigation, tabs, search, buttons, tables, badges, meters, charts, feedback, overlays, keyboard shortcuts and responsive layouts. Define empty, pending, error, disabled, selected and focus states. Include SVG icons, a labelled time series, text equivalents, legends and a heatmap. Document composition for status, activity, logs, usage, inspection and settings with synthetic creative examples.
4. Provide an interactive catalogue with theme selection, live examples, implementation snippets, usage, accessibility notes, tokens, content guidance and migration instructions. Compose three distinct original mockups around printed editions, a listening programme and a workshop. They must work on small and large screens, respond to input and run without outside requests. Keep sample images limited to fictional mockups.
5. Deliver a local design-tool bridge with generated Figma variables, styles and sample components, a machine-readable component catalogue, an agent skill and a read-only stdio MCP tool for discovery. Never connect to a design account or install globally. Clearly separate host testing from local contract testing.
6. Maintain a changelog, component contribution rules and a compatibility policy. Changes to names, role meaning, keyboard behavior or markup require migration notes.

## Version 0.2

- Keep the studio, kitchen sink and caption explorer synthetic. Square controls and flat panels apply throughout the interface and generated design samples. Preserve geometric illustrations and data marks.
- Provide stable names, landmark focus, live results, invalid and busy states, keyboard operation, forced colours and reduced motion. Keep automated accessibility tree checks distinct from manual screen reader observations.
- Exercise React, Vue and Svelte adapters in real browser mounts. Keep the remaining catalogue available through Solid.
- Offer local notifications, opt-in generic desktop alerts and removable offline preview storage. Store only named static assets. Keep application data in memory.

## Version 0.3

- Compare a time series by ordered contributions and percentage. Retain actual counts in a table and distinguish unmeasured samples from zero.
- Link the selected period to ranked counts and intervals. Keep each series identifiable across views, with a numeric reading in every theme.
- Use the local proof room to exercise chat drafts, cancellation, retry, tool inspection and one-time decisions. Keep data and permissions in the host. Every action has a visible outcome.

## Acceptance

- Verify a clean locked install and reproducible build, typecheck, invalid inputs, installed package exports, native HTML, reactive compiled Solid, catalogue completeness, MCP round trip and design-tool generation.
- Exercise all themes and mockups in a real browser at desktop and phone widths. Check overflow, theme persistence, keyboard and dialog focus, reduced motion, monochrome pixels, accessibility and visual snapshots. Target WCAG 2.2 AA. Keep manual assistive technology and design-host certification distinct from automated tests.
- Verify GitHub privacy and exact main after delivery. Only explicitly authorized private source releases are permitted. No public deployment, registry publication or changes to consumer applications.
