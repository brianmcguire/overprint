![Overprint：Night テーマの Proof room で見る 28 日間の印刷実績](../overprint.jpg)

# Overprint

印刷工房のタイポグラフィで、豊富なデータを見せるインターフェースを作りましょう。

[![Solid 1.9.x](../../docs/badges/solid.svg)](../../docs/guide.md#choose-your-entry-point) [![React 19](../../docs/badges/react.svg)](../../site/hosts/react.ts) [![Vue 3.5](../../docs/badges/vue.svg)](../../site/hosts/vue.ts) [![Svelte 5](../../docs/badges/svelte.svg)](../../site/hosts/svelte.svelte) [![Node.js 22.15+](../../docs/badges/node.svg)](../../package.json) [![MIT ライセンス](../../docs/badges/license.svg)](../../LICENSE-MIT) [![GitHub Sponsors](../../docs/badges/sponsor.svg)](https://github.com/sponsors/vincentkoc)

[English](../../README.md) · [简体中文](README.zh-CN.md) · **日本語** · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md)

Overprint は HTML と CSS だけでも使えます。SolidJS では全 52 種類のコンポーネントを、React、Vue、Svelte では各アダプターを通じてそれぞれ 10 種類を利用できます。見出しには Geist を使い、数値の桁は Geist Mono で揃えます。ポスターのカタログにも、印刷キューにも、並列ツール呼び出しのトレースにも、同じ文字サイズと余白のスケールを使えます。ページのほかの部分はそのままに、パネルを 1 つだけ **Night** に切り替えることもできます。

[導入ガイド](../../docs/guide.md) · [コンポーネント一覧](../../src/catalog.json) · [デザイン概要](../../docs/spec.md) · [変更履歴](../../CHANGELOG.md)

## ギャラリーを試す

Node.js 22.15 以降と npm を使い、リポジトリのルートで次のコマンドを実行します。最初のコマンドで依存パッケージをダウンロードします。ビルドすると、ライブラリ、デザインツール用のプラグイン、ローカルギャラリーが生成されます。

```sh
npm ci
npm run build
npm run preview
```

表示された URL の末尾に `?theme=night#proof` を付けてブラウザーで開きます。デモでは架空のデータを使うため、API キーもモデルも不要です。

**用紙を最も多く使ったのはどの印刷カテゴリーでしょうか？** **Proof room** の **Production mix** で日付を選ぶと、グラフの下のランキングと Folio の横の日付が連動して変わります。**Counts** から **Share** に切り替え、忙しい日と余裕のある日でカテゴリーの構成比を比べてみましょう。**Summarise day** → **Send** を選ぶと、その日の用紙の総枚数と使用枚数が最多のカテゴリーがわかります。次に **Save proof** → **Send** を選んで、校正刷りの下書きを確認します。

**⌘K** または **Ctrl+K** を押すと、別のサンプルへの移動、テーマの変更、**Paper** と **Compact** の切り替えができます。**Components** で **Source** を開くとコードが表示されます。**Tokens** では、適用中のカラーパレットと各種スケールを確認できます。

## 操作を試せる 6 つのサンプル

[![Paper Studies を見る：「Daybreak」「Afterimage」「Tiled garden」](../paper-studies.jpg)](../previews/showcase.png)

デモ名をクリックするとデスクトップ版のスクリーンショットが開きます。スマートフォン版は右端のリンクからご覧ください。

| デモ | 試してみること | スマートフォン版 |
| --- | --- | --- |
| [Proof room](../../docs/previews/proof.png) | **Check stock** → **Send** を選び、失敗したツール呼び出しを再試行します。 | [Night](../../docs/previews/mobile-proof.png) |
| [Print studio](../../docs/previews/admin.png) | ステータスで絞り込み、複数の印刷ジョブを選んで一括更新します。 | [Night](../../docs/previews/mobile-admin.png) |
| [Run explorer](../../docs/previews/lab.png) | 画像キャプション生成の実行記録を再生し、個別のステップを確認して、2 件の評価を比較します。 | [Pop](../../docs/previews/mobile-lab.png) |
| [Paper Studies](../../docs/previews/showcase.png) | 印刷作品を 1 点保存し、コレクションを絞り込みます。 | [Pop](../../docs/previews/mobile-showcase.png) |
| [Side B](../../docs/previews/records.png) | 合成音源のプレビューを 4 秒間再生します。 | [Mono](../../docs/previews/mobile-records.png) |
| [Open Studio](../../docs/previews/workshops.png) | ワークショップを絞り込み、セッションを 1 つその日の予定に追加します。 | [Night](../../docs/previews/mobile-workshops.png) |

<details>
<summary>レイアウトを比較する、ジョブを書き出す、オフラインで作業する</summary>

プレビュー URL の末尾に `?layout=press&theme=pop#admin` を付けます。**Press**（罫線で区切ったセクションとグリッド）と **Cards**（パネルとドーナツグラフ）を切り替えてみましょう。選択した期間、キュー、編集内容はそのまま残ります。CSV には条件に一致するすべての行が含まれます。用紙の入荷はキューとは別に管理されます。

**Notifications** で **Keep available offline** を選びます。**Ready offline** と表示されたら、同じブラウザーで同じ URL をもう一度開きます。この設定をオフにすると、キャッシュされたプレビューが削除されます。ページを再読み込みすると、ジョブ、入荷記録、アクティビティ、受信トレイ、デスクトップ通知がリセットされます。ブラウザーには表示設定が保存され、通知の許可も残る場合があります。[オフライン時の動作](../../docs/guide.md#feedback-and-offline-use)

</details>

## アプリで Overprint を使う

**HTML と CSS。** `dist/library/overprint.css` と 2 種類のフォント、それぞれのライセンスファイルをまとめてコピーします。スタイルシートを読み込み、コンテナに `class="op overprint-pop"` を追加します。グレースケールには `overprint-mono`、深いプラム色には `overprint-night` を使います。[HTML のサンプル](../../site/native.html)は JavaScript なしで動作します。

**SolidJS。** このリポジトリで `npm pack` を実行します。生成されたローカルアーカイブと `solid-js@^1.9` をアプリにインストールします。Solid のエントリーポイントには、ブラウザー向けにコンパイル済みの全 52 コンポーネントが含まれます。次の例では、校正刷り 24 件のうち 17 件が承認済みであることを示します。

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

**React、Vue、Svelte。** 同じアーカイブと Solid ランタイムをインストールします。CSS のインポートは 1 回だけで十分です。いずれのアダプターでも、`Surface`、`Button`、`NetworkGraph`、`TraceWaterfall`、`ContextMeter`、`EvalMatrix`、`ChatTranscript`、`ChatComposer`、`ToolCall`、`ApprovalPrompt` の 10 個のコンポーネントを使えます。

- [React 19 と React DOM 19](../../site/hosts/react.ts): `@vincentkoc/overprint/react`
- [Vue 3.5](../../site/hosts/vue.ts): `@vincentkoc/overprint/vue`
- [Svelte 5](../../site/hosts/svelte.svelte): `@vincentkoc/overprint/svelte`

[トークンと TSX のコンパイラー](../../docs/guide.md#choose-your-entry-point)、[Figma プラグイン](../../docs/guide.md#design-tools)、[MCP を使ったローカルでのコンポーネント検索](../../docs/guide.md#agent-tools)については、導入ガイドをご覧ください。

## 変更を検証する

Playwright 用の Chromium をダウンロードしてから、チェックを実行します。パッケージのテストでは、アーカイブを公開せずにローカルにインストールします。

```sh
npx playwright install chromium
npm run check
```

比較用の基準画像は macOS で撮影したものです。更新する前に、フォントの描画の違いを確認してください。自動チェックだけで済ませず、[スクリーンリーダーで一連の操作を確認](../../docs/guide.md#screen-reader-walkthrough)してください。

リポジトリと npm パッケージは引き続き非公開です。

[MIT ライセンス](../../LICENSE-MIT) · [サードパーティに関する表記](../../NOTICE.md) · [コントリビューションガイド](../../CONTRIBUTING.md)
