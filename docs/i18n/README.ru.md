![Overprint: объём печати за 28 дней в разделе Proof room с темой Night](../overprint.jpg)

# Overprint

Создавайте насыщенные данными интерфейсы с типографикой печатной мастерской.

[![Solid 1.9.x](../../docs/badges/solid.svg)](../../docs/guide.md#choose-your-entry-point) [![React 19](../../docs/badges/react.svg)](../../site/hosts/react.ts) [![Vue 3.5](../../docs/badges/vue.svg)](../../site/hosts/vue.ts) [![Svelte 5](../../docs/badges/svelte.svg)](../../site/hosts/svelte.svelte) [![Node.js 22.15+](../../docs/badges/node.svg)](../../package.json) [![Лицензия MIT](../../docs/badges/license.svg)](../../LICENSE-MIT) [![GitHub Sponsors](../../docs/badges/sponsor.svg)](https://github.com/sponsors/vincentkoc)

[English](../../README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · **Русский**

Overprint можно использовать с обычными HTML и CSS. Для SolidJS доступны все 52 компонента, а для React, Vue и Svelte — по десять через соответствующий адаптер. Заголовки набраны шрифтом Geist, а благодаря Geist Mono цифры в столбцах стоят ровно друг под другом. Используйте одни и те же шкалы размеров шрифта и отступов для каталога плакатов, очереди печати и трассировки параллельных вызовов инструментов. Тему **Night** можно включить для одной панели, не меняя оформления остальной страницы.

[Руководство по интеграции](../../docs/guide.md) · [Каталог компонентов](../../src/catalog.json) · [Концепция дизайна](../../docs/spec.md) · [История изменений](../../CHANGELOG.md)

## Попробуйте галерею

Выполните команды в корневом каталоге репозитория. Вам понадобятся Node.js версии 22.15 или выше и npm. Первая команда скачивает зависимости. При сборке создаются библиотека, плагин для дизайна и локальная галерея.

```sh
npm ci
npm run build
npm run preview
```

Добавьте `?theme=night#proof` в конец адреса, который появится в терминале, и откройте его в браузере. В демонстрациях используются вымышленные данные. Ни ключ API, ни модель не нужны.

**На какую категорию печати ушло больше всего бумаги?** Откройте **Proof room** и выберите день на диаграмме **Production mix**. Рейтинг под диаграммой и дата рядом с Folio обновятся одновременно. Переключитесь с **Counts** на **Share**, чтобы сравнить доли категорий в дни с высокой и низкой загрузкой. Выберите **Summarise day** → **Send**, чтобы увидеть общее число листов и узнать, какая категория лидирует. Затем нажмите **Save proof** → **Send**, чтобы проверить черновик.

Нажмите **⌘K** или **Ctrl+K**, чтобы переходить между примерами, менять тему или переключаться между режимами **Paper** и **Compact**. В разделе **Components** откройте **Source**, чтобы посмотреть код. В разделе **Tokens** показаны текущая палитра и шкалы.

## Шесть интерактивных примеров

[![Открыть Paper Studies: Daybreak, Afterimage и Tiled garden](../paper-studies.jpg)](../previews/showcase.png)

Нажмите на название примера, чтобы открыть снимок экрана с версией для компьютера. Ссылки на мобильную версию — в последнем столбце.

| Пример | Что попробовать | На телефоне |
| --- | --- | --- |
| [Proof room](../../docs/previews/proof.png) | Выберите **Check stock** → **Send** и повторите неудачный вызов инструмента. | [Night](../../docs/previews/mobile-proof.png) |
| [Print studio](../../docs/previews/admin.png) | Отфильтруйте заказы по статусу, выберите несколько и обновите их одновременно. | [Night](../../docs/previews/mobile-admin.png) |
| [Run explorer](../../docs/previews/lab.png) | Воспроизведите сеанс создания подписей к изображениям, изучите один из шагов и сравните две оценки. | [Pop](../../docs/previews/mobile-lab.png) |
| [Paper Studies](../../docs/previews/showcase.png) | Сохраните оттиск и отфильтруйте коллекцию. | [Pop](../../docs/previews/mobile-showcase.png) |
| [Side B](../../docs/previews/records.png) | Прослушайте четырёхсекундный синтезированный фрагмент трека. | [Mono](../../docs/previews/mobile-records.png) |
| [Open Studio](../../docs/previews/workshops.png) | Отфильтруйте мастер-классы и добавьте занятие в своё расписание на день. | [Night](../../docs/previews/mobile-workshops.png) |

<details>
<summary>Сравнение макетов, экспорт заказов и работа без сети</summary>

Добавьте `?layout=press&theme=pop#admin` в конец адреса страницы предпросмотра. Переключайтесь между макетами **Press** (сетка и линии между разделами) и **Cards** (панели и кольцевая диаграмма). Выбранный период, очередь и внесённые изменения сохраняются. В CSV-файл попадают все строки, соответствующие фильтру. Поставки бумаги не зависят от очереди печати.

В разделе **Notifications** выберите **Keep available offline**. Дождитесь надписи **Ready offline**, затем снова откройте тот же адрес в том же браузере. Чтобы удалить страницу предпросмотра из кеша, отключите эту опцию. При перезагрузке страницы заказы, поставки, история действий, входящие сообщения и уведомления на рабочем столе возвращаются в исходное состояние. Браузер запоминает настройки отображения и может сохранить разрешение на показ уведомлений. [Работа без сети](../../docs/guide.md#feedback-and-offline-use)

</details>

## Как использовать Overprint в приложении

**HTML и CSS.** Скопируйте `dist/library/overprint.css` вместе с обоими шрифтами и файлами их лицензий. Подключите таблицу стилей и добавьте контейнеру атрибут `class="op overprint-pop"`. Для оформления в оттенках серого используйте `overprint-mono`, а для тёмно-сливовой палитры — `overprint-night`. [Пример на HTML](../../site/native.html) работает без JavaScript.

**SolidJS.** Выполните `npm pack` в этом репозитории. В своём приложении установите пакет из локального архива и `solid-js@^1.9`. Через точку входа Solid доступны все 52 компонента, уже скомпилированных для браузера. В этом примере утверждено 17 из 24 пробных оттисков.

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

**React, Vue и Svelte.** Установите пакет из того же архива и среду выполнения Solid. Импортируйте CSS один раз. Все три адаптера предоставляют десять компонентов: `Surface`, `Button`, `NetworkGraph`, `TraceWaterfall`, `ContextMeter`, `EvalMatrix`, `ChatTranscript`, `ChatComposer`, `ToolCall` и `ApprovalPrompt`.

- [React 19 и React DOM 19](../../site/hosts/react.ts): `@vincentkoc/overprint/react`
- [Vue 3.5](../../site/hosts/vue.ts): `@vincentkoc/overprint/vue`
- [Svelte 5](../../site/hosts/svelte.svelte): `@vincentkoc/overprint/svelte`

В руководстве описаны [компиляторы токенов и TSX](../../docs/guide.md#choose-your-entry-point), [плагин для Figma](../../docs/guide.md#design-tools) и [локальный поиск компонентов через MCP](../../docs/guide.md#agent-tools).

## Проверка изменений

Скачайте Chromium для Playwright, затем запустите проверки. Тест устанавливает пакет из архива локально, не публикуя его.

```sh
npx playwright install chromium
npm run check
```

Эталонные снимки экрана сделаны в macOS. Прежде чем обновлять их, проверьте различия в отображении шрифтов. Автоматические проверки не заменяют [ручное тестирование с программой экранного доступа](../../docs/guide.md#screen-reader-walkthrough).

Репозиторий и пакет npm остаются приватными.

[Лицензия MIT](../../LICENSE-MIT) · [Уведомления о сторонних компонентах](../../NOTICE.md) · [Как внести вклад в проект](../../CONTRIBUTING.md)
