![Overprint : 28 jours de production en imprimerie dans Proof room avec le thème Night](../overprint.jpg)

# Overprint

Créez des interfaces riches en données avec la typographie d’un atelier d’impression.

[![Solid 1.9.x](../../docs/badges/solid.svg)](../../docs/guide.md#choose-your-entry-point) [![React 19](../../docs/badges/react.svg)](../../site/hosts/react.ts) [![Vue 3.5](../../docs/badges/vue.svg)](../../site/hosts/vue.ts) [![Svelte 5](../../docs/badges/svelte.svg)](../../site/hosts/svelte.svelte) [![Node.js 22.15+](../../docs/badges/node.svg)](../../package.json) [![Licence MIT](../../docs/badges/license.svg)](../../LICENSE-MIT) [![GitHub Sponsors](../../docs/badges/sponsor.svg)](https://github.com/sponsors/vincentkoc)

[English](../../README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · **Français** · [Deutsch](README.de.md) · [Русский](README.ru.md)

Utilisez Overprint en HTML et CSS sans framework, avec les 52 composants SolidJS ou avec les dix composants proposés par chacun des adaptateurs React, Vue et Svelte. Les titres se composent en Geist et les chiffres s’alignent grâce à Geist Mono. Utilisez les mêmes échelles typographiques et d’espacement pour un catalogue d’affiches, une file d’attente d’impression ou une trace d’appels d’outils en parallèle. Appliquez le thème **Night** à un seul panneau sans modifier le reste de la page.

[Guide d’intégration](../../docs/guide.md) · [Catalogue des composants](../../src/catalog.json) · [Note de conception](../../docs/spec.md) · [Journal des modifications](../../CHANGELOG.md)

## Essayez la galerie

À la racine du dépôt, exécutez les commandes suivantes avec Node.js 22.15+ et npm. La première télécharge les dépendances. La compilation génère la bibliothèque, le module de conception et la galerie locale.

```sh
npm ci
npm run build
npm run preview
```

Ajoutez `?theme=night#proof` à la fin de l’URL affichée dans le terminal et ouvrez-la dans votre navigateur. Les démonstrations utilisent des données fictives. Vous n’avez besoin ni d’une clé d’API ni d’un modèle.

**Quelle catégorie d’impression a consommé le plus de papier ?** Dans **Proof room**, sélectionnez une journée dans **Production mix**. Le classement sous le graphique et la date à côté de Folio changent en même temps. Passez de **Counts** à **Share** pour comparer la répartition par catégorie entre les journées chargées et les journées calmes. Choisissez **Summarise day** → **Send** pour voir le nombre total de feuilles et la catégorie en tête, puis **Save proof** → **Send** pour relire un brouillon.

Appuyez sur **⌘K** ou **Ctrl+K** pour passer d’un exemple à l’autre, changer de thème ou activer et désactiver les options **Paper** et **Compact**. Dans **Components**, ouvrez **Source** pour voir le code. **Tokens** affiche la palette et les échelles actives.

## Six exemples interactifs

[![Voir Paper Studies : Daybreak, Afterimage et Tiled garden](../paper-studies.jpg)](../previews/showcase.png)

Sélectionnez le nom d’une démonstration pour voir la capture d’écran sur ordinateur ou utilisez la dernière colonne pour voir la version mobile.

| Démonstration | À essayer | Mobile |
| --- | --- | --- |
| [Proof room](../../docs/previews/proof.png) | Choisissez **Check stock** → **Send** et relancez l’appel d’outil qui a échoué. | [Night](../../docs/previews/mobile-proof.png) |
| [Print studio](../../docs/previews/admin.png) | Filtrez les travaux par statut, sélectionnez-en plusieurs et mettez-les à jour en une seule fois. | [Night](../../docs/previews/mobile-admin.png) |
| [Run explorer](../../docs/previews/lab.png) | Rejouez la génération d’une légende d’image, examinez une étape et comparez deux évaluations. | [Pop](../../docs/previews/mobile-lab.png) |
| [Paper Studies](../../docs/previews/showcase.png) | Enregistrez un tirage et filtrez la collection. | [Pop](../../docs/previews/mobile-showcase.png) |
| [Side B](../../docs/previews/records.png) | Écoutez quatre secondes d’un morceau de musique synthétisée. | [Mono](../../docs/previews/mobile-records.png) |
| [Open Studio](../../docs/previews/workshops.png) | Filtrez les ateliers et ajoutez une séance à votre programme de la journée. | [Night](../../docs/previews/mobile-workshops.png) |

<details>
<summary>Comparer les mises en page, exporter des travaux et travailler hors ligne</summary>

Ajoutez `?layout=press&theme=pop#admin` à la fin de l’URL de prévisualisation. Passez de **Press** (sections séparées par des filets et grille) à **Cards** (panneaux et graphique en anneau) et inversement. La période, la file d’attente et les modifications sont conservées. Le fichier CSV contient toutes les lignes qui correspondent au filtre. Les livraisons de fournitures sont indépendantes de la file d’attente.

Dans **Notifications**, choisissez **Keep available offline**. Attendez que **Ready offline** s’affiche, puis rouvrez la même URL dans le même navigateur. Désactivez l’option pour supprimer l’aperçu du cache. Le rechargement de la page réinitialise les travaux, les livraisons, l’activité, la boîte de réception et les alertes du bureau. Le navigateur mémorise les préférences d’affichage et peut conserver l’autorisation d’afficher des notifications. [Utilisation hors ligne](../../docs/guide.md#feedback-and-offline-use)

</details>

## Utilisez Overprint dans une application

**HTML et CSS.** Copiez `dist/library/overprint.css` avec les deux polices et leurs fichiers de licence. Chargez la feuille de style et ajoutez `class="op overprint-pop"` à un conteneur. Utilisez `overprint-mono` pour les niveaux de gris ou `overprint-night` pour les tons prune foncé. L’[exemple HTML](../../site/native.html) fonctionne sans JavaScript.

**SolidJS.** Exécutez `npm pack` dans ce dépôt. Dans votre application, installez l’archive locale et `solid-js@^1.9`. Le point d’entrée Solid comprend les 52 composants compilés pour le navigateur. Dans cet exemple, 17 épreuves sur 24 ont été approuvées.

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

**React, Vue et Svelte.** Installez la même archive et l’environnement d’exécution de Solid. Importez le CSS une seule fois. Les trois adaptateurs donnent accès à dix composants : `Surface`, `Button`, `NetworkGraph`, `TraceWaterfall`, `ContextMeter`, `EvalMatrix`, `ChatTranscript`, `ChatComposer`, `ToolCall` et `ApprovalPrompt`.

- [React 19 et React DOM 19](../../site/hosts/react.ts) : `@vincentkoc/overprint/react`
- [Vue 3.5](../../site/hosts/vue.ts) : `@vincentkoc/overprint/vue`
- [Svelte 5](../../site/hosts/svelte.svelte) : `@vincentkoc/overprint/svelte`

Consultez les sections du guide sur les [compilateurs de tokens et de TSX](../../docs/guide.md#choose-your-entry-point), le [module pour Figma](../../docs/guide.md#design-tools) et la [recherche locale de composants via MCP](../../docs/guide.md#agent-tools).

## Vérifiez une modification

Téléchargez Chromium pour Playwright, puis lancez les vérifications. Le test du paquet installe l’archive localement sans la publier.

```sh
npx playwright install chromium
npm run check
```

Les images de référence ont été capturées sous macOS. Examinez les différences de rendu des polices avant de les mettre à jour. Les vérifications automatisées ne remplacent pas un [test pas à pas avec un lecteur d’écran](../../docs/guide.md#screen-reader-walkthrough).

Le dépôt et le paquet npm restent privés.

[Licence MIT](../../LICENSE-MIT) · [Mentions relatives aux tiers](../../NOTICE.md) · [Comment contribuer](../../CONTRIBUTING.md)
