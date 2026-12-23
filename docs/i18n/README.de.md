![Overprint: 28 Tage Druckproduktion in der Ansicht „Proof room“ im Design Night](../overprint.jpg)

# Overprint

Gestalte datenreiche Benutzeroberflächen mit der Typografie einer Druckwerkstatt.

[![Solid 1.9.x](../../docs/badges/solid.svg)](../../docs/guide.md#choose-your-entry-point) [![React 19](../../docs/badges/react.svg)](../../site/hosts/react.ts) [![Vue 3.5](../../docs/badges/vue.svg)](../../site/hosts/vue.ts) [![Svelte 5](../../docs/badges/svelte.svg)](../../site/hosts/svelte.svelte) [![Node.js 22.15+](../../docs/badges/node.svg)](../../package.json) [![MIT-Lizenz](../../docs/badges/license.svg)](../../LICENSE-MIT) [![GitHub Sponsors](../../docs/badges/sponsor.svg)](https://github.com/sponsors/vincentkoc)

[English](../../README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · **Deutsch** · [Русский](README.ru.md)

Nutze Overprint mit reinem HTML und CSS, allen 52 SolidJS-Komponenten oder den jeweils zehn Komponenten der Adapter für React, Vue und Svelte. Überschriften sind in Geist gesetzt. Geist Mono sorgt dafür, dass die Ziffern bündig untereinanderstehen. Für einen Plakatkatalog, eine Druckwarteschlange oder die Ablaufansicht paralleler Tool-Aufrufe kannst du dieselben Abstufungen für Schriftgrößen und Abstände verwenden. Du kannst auch ein einzelnes Panel auf **Night** umstellen, ohne den Rest der Seite zu verändern.

[Integrationsleitfaden](../../docs/guide.md) · [Komponentenkatalog](../../src/catalog.json) · [Designkonzept](../../docs/spec.md) · [Änderungen](../../CHANGELOG.md)

## Galerie ausprobieren

Führe die folgenden Befehle im Stammverzeichnis des Repositorys mit Node.js 22.15 oder höher und npm aus. Der erste Befehl lädt die Abhängigkeiten herunter. Der Build erzeugt die Bibliothek, das Design-Plugin und die lokale Galerie.

```sh
npm ci
npm run build
npm run preview
```

Hänge `?theme=night#proof` an die ausgegebene URL an und öffne sie im Browser. Die Demos verwenden frei erfundene Daten. Du brauchst weder einen API-Schlüssel noch ein Modell.

**In welcher Druckkategorie wurde am meisten Papier verbraucht?** Wähle in **Proof room** unter **Production mix** einen Tag aus. Die Rangliste unter dem Diagramm und das Datum neben Folio ändern sich gleichzeitig. Wechsle von **Counts** zu **Share**, um die Anteile der Kategorien an stark und schwach ausgelasteten Tagen zu vergleichen. Wähle **Summarise day** → **Send**, um zu sehen, wie viele Blatt Papier insgesamt verbraucht wurden und welche Kategorie vorn liegt. Mit **Save proof** → **Send** kannst du anschließend einen Entwurf prüfen.

Drücke **⌘K** oder **Ctrl+K**, um zwischen Beispielen zu springen, das Design zu wechseln oder zwischen **Paper** und **Compact** umzuschalten. Öffne in **Components** die Ansicht **Source**, um den Quellcode zu sehen. Unter **Tokens** findest du die aktive Farbpalette und die aktuellen Skalen.

## Sechs interaktive Beispiele

[![Paper Studies ansehen: Daybreak, Afterimage und Tiled garden](../paper-studies.jpg)](../previews/showcase.png)

Klicke auf den Namen einer Demo, um den Screenshot der Desktopansicht zu öffnen. Die Smartphoneansicht findest du in der letzten Spalte.

| Demo | Zum Ausprobieren | Smartphone |
| --- | --- | --- |
| [Proof room](../../docs/previews/proof.png) | Wähle **Check stock** → **Send** und wiederhole den fehlgeschlagenen Tool-Aufruf. | [Night](../../docs/previews/mobile-proof.png) |
| [Print studio](../../docs/previews/admin.png) | Filtere nach Status, wähle mehrere Aufträge aus und aktualisiere sie gemeinsam. | [Night](../../docs/previews/mobile-admin.png) |
| [Run explorer](../../docs/previews/lab.png) | Spiele einen Durchlauf zur Erstellung von Bildunterschriften erneut ab, prüfe einen Schritt und vergleiche zwei Auswertungen. | [Pop](../../docs/previews/mobile-lab.png) |
| [Paper Studies](../../docs/previews/showcase.png) | Speichere einen Druck und filtere die Sammlung. | [Pop](../../docs/previews/mobile-showcase.png) |
| [Side B](../../docs/previews/records.png) | Hör dir eine vier Sekunden lange, synthetisch erzeugte Hörprobe eines Titels an. | [Mono](../../docs/previews/mobile-records.png) |
| [Open Studio](../../docs/previews/workshops.png) | Filtere die Workshops und füge deinem Tagesplan einen Termin hinzu. | [Night](../../docs/previews/mobile-workshops.png) |

<details>
<summary>Layouts vergleichen, Aufträge exportieren und offline arbeiten</summary>

Hänge `?layout=press&theme=pop#admin` an die Vorschau-URL an. Wechsle zwischen **Press** (Abschnitte mit Trennlinien und ein Raster) und **Cards** (Panels und ein Ringdiagramm). Zeitraum, Warteschlange und Änderungen bleiben erhalten. Die CSV-Datei enthält alle Zeilen, die den Filterkriterien entsprechen. Papierlieferungen sind von der Warteschlange unabhängig.

Wähle unter **Notifications** die Option **Keep available offline**. Warte, bis **Ready offline** erscheint, und öffne dieselbe URL dann erneut im selben Browser. Deaktiviere die Option, um die Vorschau aus dem Cache zu löschen. Wenn du die Seite neu lädst, werden Aufträge, Lieferungen, Aktivitäten, Posteingang und Desktop-Benachrichtigungen zurückgesetzt. Der Browser speichert die Anzeigeeinstellungen und behält möglicherweise auch die Berechtigung für Benachrichtigungen bei. [Verhalten im Offlinebetrieb](../../docs/guide.md#feedback-and-offline-use)

</details>

## Overprint in einer App verwenden

**HTML und CSS.** Kopiere `dist/library/overprint.css` zusammen mit beiden Schriftarten und den zugehörigen Lizenzdateien. Binde das Stylesheet ein und füge einem Container `class="op overprint-pop"` hinzu. Verwende `overprint-mono` für Graustufen oder `overprint-night` für einen dunklen Pflaumenton. Das [HTML-Beispiel](../../site/native.html) funktioniert ohne JavaScript.

**SolidJS.** Führe in diesem Repository `npm pack` aus. Installiere in deiner App das lokale Archiv und `solid-js@^1.9`. Der Einstiegspunkt für Solid enthält alle 52 Komponenten, die bereits für den Browser kompiliert sind. In diesem Beispiel sind 17 von 24 Probedrucken freigegeben.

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

**React, Vue und Svelte.** Installiere dasselbe Archiv und die Solid-Laufzeitumgebung. Importiere das CSS einmal. Alle drei Adapter stellen zehn Komponenten bereit: `Surface`, `Button`, `NetworkGraph`, `TraceWaterfall`, `ContextMeter`, `EvalMatrix`, `ChatTranscript`, `ChatComposer`, `ToolCall` und `ApprovalPrompt`.

- [React 19 und React DOM 19](../../site/hosts/react.ts): `@vincentkoc/overprint/react`
- [Vue 3.5](../../site/hosts/vue.ts): `@vincentkoc/overprint/vue`
- [Svelte 5](../../site/hosts/svelte.svelte): `@vincentkoc/overprint/svelte`

Im Leitfaden findest du Informationen zu den [Compilern für Tokens und TSX](../../docs/guide.md#choose-your-entry-point), zum [Figma-Plugin](../../docs/guide.md#design-tools) und zur [lokalen Komponentensuche über MCP](../../docs/guide.md#agent-tools).

## Änderungen prüfen

Lade Chromium für Playwright herunter und führe dann die Prüfungen aus. Der Pakettest installiert das Archiv lokal, ohne es zu veröffentlichen.

```sh
npx playwright install chromium
npm run check
```

Die Referenzbilder wurden unter macOS erstellt. Prüfe vor einer Aktualisierung, ob es Unterschiede in der Schriftdarstellung gibt. Automatisierte Prüfungen ersetzen keinen [manuellen Test mit einem Screenreader](../../docs/guide.md#screen-reader-walkthrough).

Repository und npm-Paket bleiben privat.

[MIT-Lizenz](../../LICENSE-MIT) · [Hinweise zu Drittanbietern](../../NOTICE.md) · [Hinweise zur Mitarbeit](../../CONTRIBUTING.md)
