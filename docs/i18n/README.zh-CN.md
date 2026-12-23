![Overprint：Night 主题下的 Proof room 图表，展示 28 天的印刷量](../overprint.jpg)

# Overprint

用印刷工作室的排版风格，打造数据丰富的界面。

[![Solid 1.9.x](../../docs/badges/solid.svg)](../../docs/guide.md#choose-your-entry-point) [![React 19](../../docs/badges/react.svg)](../../site/hosts/react.ts) [![Vue 3.5](../../docs/badges/vue.svg)](../../site/hosts/vue.ts) [![Svelte 5](../../docs/badges/svelte.svg)](../../site/hosts/svelte.svelte) [![Node.js 22.15+](../../docs/badges/node.svg)](../../package.json) [![MIT 许可证](../../docs/badges/license.svg)](../../LICENSE-MIT) [![GitHub Sponsors](../../docs/badges/sponsor.svg)](https://github.com/sponsors/vincentkoc)

[English](../../README.md) · **简体中文** · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md)

Overprint 可以只用 HTML 和 CSS，也可以搭配框架使用。SolidJS 提供全部 52 个组件，React、Vue 和 Svelte 适配器各提供 10 个组件。标题用 Geist，数字用 Geist Mono 对齐。无论是海报目录、印刷队列，还是并行工具调用的追踪视图，都可以沿用同一套字号和间距规范。你还可以单独将一个面板切换到 **Night** 主题，页面其余部分保持不变。

[集成指南](../../docs/guide.md) · [组件目录](../../src/catalog.json) · [设计概要](../../docs/spec.md) · [更新日志](../../CHANGELOG.md)

## 试用示例库

使用 Node.js 22.15 或更高版本和 npm，在仓库根目录运行以下命令。第一条命令会下载依赖。构建完成后，你会得到组件库、设计插件和本地示例库。

```sh
npm ci
npm run build
npm run preview
```

在终端输出的网址末尾加上 `?theme=night#proof`，然后用浏览器打开。演示使用虚构数据，不需要 API 密钥或模型。

**哪类印刷品用纸最多？** 在 **Proof room** 的 **Production mix** 中选择一天。图表下方的排名和 Folio 旁的日期会同步更新。从 **Counts** 切换到 **Share**，比较业务繁忙和清闲时各类印刷品的用纸占比。选择 **Summarise day** → **Send** 查看当天的用纸总张数和用纸最多的类别，再选择 **Save proof** → **Send** 查看校样草稿。

按 **⌘K** 或 **Ctrl+K** 即可跳转到其他示例、更换主题，或在 **Paper** 和 **Compact** 之间切换。在 **Components** 中打开 **Source** 可以查看代码。**Tokens** 显示当前的调色板以及字号、间距等的分级取值。

## 六个可交互的示例

[![查看 Paper Studies：《Daybreak》《Afterimage》和《Tiled garden》](../paper-studies.jpg)](../previews/showcase.png)

点击示例名称查看桌面版截图，点击最后一列的链接查看手机版截图。

| 示例 | 试一试 | 手机版 |
| --- | --- | --- |
| [Proof room](../../docs/previews/proof.png) | 选择 **Check stock** → **Send**，然后重试失败的工具调用。 | [Night](../../docs/previews/mobile-proof.png) |
| [Print studio](../../docs/previews/admin.png) | 按状态筛选，选中多个印刷任务并批量更新。 | [Night](../../docs/previews/mobile-admin.png) |
| [Run explorer](../../docs/previews/lab.png) | 回放一次图注生成过程，查看其中一个步骤并比较两次评估结果。 | [Pop](../../docs/previews/mobile-lab.png) |
| [Paper Studies](../../docs/previews/showcase.png) | 收藏一件印刷作品，然后筛选作品集。 | [Pop](../../docs/previews/mobile-showcase.png) |
| [Side B](../../docs/previews/records.png) | 试听一段 4 秒的合成音乐。 | [Mono](../../docs/previews/mobile-records.png) |
| [Open Studio](../../docs/previews/workshops.png) | 筛选工作坊，将其中一场加入当天的日程。 | [Night](../../docs/previews/mobile-workshops.png) |

<details>
<summary>比较布局、导出印刷任务和离线使用</summary>

在预览网址末尾加上 `?layout=press&theme=pop#admin`。试着在 **Press**（用线条分隔各区，采用网格布局）和 **Cards**（面板和环形图）之间切换。所选时段、队列和已做的修改都会保留。导出的 CSV 包含所有符合筛选条件的行。纸张到货记录与印刷队列相互独立。

在 **Notifications** 中选择 **Keep available offline**。等到出现 **Ready offline** 后，在同一浏览器中重新打开同一网址。关闭该选项即可清除缓存的预览内容。重新加载页面会重置印刷任务、到货记录、活动记录、收件箱和桌面提醒。浏览器会记住显示偏好，也可能保留通知权限。[离线使用说明](../../docs/guide.md#feedback-and-offline-use)

</details>

## 在应用中使用 Overprint

**HTML 和 CSS。** 将 `dist/library/overprint.css`、两款字体及其许可文件一起复制到应用中。加载样式表，然后为容器添加 `class="op overprint-pop"`。灰度主题用 `overprint-mono`，深梅紫色主题用 `overprint-night`。[HTML 示例](../../site/native.html)无需 JavaScript 即可运行。

**SolidJS。** 在本仓库中运行 `npm pack`，然后在应用中安装生成的本地压缩包和 `solid-js@^1.9`。Solid 入口包含全部 52 个组件，均已编译为浏览器可用的代码。下面的示例显示，24 份校样中有 17 份已获批准。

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

**React、Vue 和 Svelte。** 安装同一个压缩包和 Solid 运行时。CSS 只需导入一次。三个适配器都提供十个组件：`Surface`、`Button`、`NetworkGraph`、`TraceWaterfall`、`ContextMeter`、`EvalMatrix`、`ChatTranscript`、`ChatComposer`、`ToolCall` 和 `ApprovalPrompt`。

- [React 19 和 React DOM 19](../../site/hosts/react.ts): `@vincentkoc/overprint/react`
- [Vue 3.5](../../site/hosts/vue.ts): `@vincentkoc/overprint/vue`
- [Svelte 5](../../site/hosts/svelte.svelte): `@vincentkoc/overprint/svelte`

有关[设计令牌和 TSX 编译器](../../docs/guide.md#choose-your-entry-point)、[Figma 插件](../../docs/guide.md#design-tools)以及[如何通过 MCP 在本地查找组件](../../docs/guide.md#agent-tools)，请参阅集成指南。

## 验证改动

先为 Playwright 下载 Chromium，再运行检查。软件包测试会在本地安装压缩包，不会发布软件包。

```sh
npx playwright install chromium
npm run check
```

基准截图来自 macOS。更新截图前，请先检查字体渲染差异。自动化检查不能代替[使用屏幕阅读器逐步验证](../../docs/guide.md#screen-reader-walkthrough)。

仓库和 npm 包仍为私有。

[MIT 许可证](../../LICENSE-MIT) · [第三方声明](../../NOTICE.md) · [贡献指南](../../CONTRIBUTING.md)
