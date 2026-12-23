![Overprint: Night 테마의 Proof room에서 본 28일간의 인쇄량](../overprint.jpg)

# Overprint

인쇄 공방의 타이포그래피로 풍부한 데이터를 담은 인터페이스를 만들어 보세요.

[![Solid 1.9.x](../../docs/badges/solid.svg)](../../docs/guide.md#choose-your-entry-point) [![React 19](../../docs/badges/react.svg)](../../site/hosts/react.ts) [![Vue 3.5](../../docs/badges/vue.svg)](../../site/hosts/vue.ts) [![Svelte 5](../../docs/badges/svelte.svg)](../../site/hosts/svelte.svelte) [![Node.js 22.15+](../../docs/badges/node.svg)](../../package.json) [![MIT 라이선스](../../docs/badges/license.svg)](../../LICENSE-MIT) [![GitHub Sponsors](../../docs/badges/sponsor.svg)](https://github.com/sponsors/vincentkoc)

[English](../../README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · **한국어** · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Русский](README.ru.md)

Overprint는 HTML과 CSS만으로도 사용할 수 있습니다. SolidJS에서는 52개 컴포넌트를 모두 사용할 수 있고, React, Vue, Svelte 어댑터는 각각 10개를 제공합니다. 제목에는 Geist를 쓰고 숫자는 Geist Mono로 자릿수를 맞춥니다. 포스터 카탈로그부터 인쇄 대기열, 병렬 도구 호출 추적 화면까지 같은 글자 크기와 간격 기준을 적용할 수 있습니다. 페이지의 다른 부분은 그대로 두고 패널 하나만 **Night** 테마로 바꿀 수도 있습니다.

[통합 가이드](../../docs/guide.md) · [컴포넌트 카탈로그](../../src/catalog.json) · [디자인 개요](../../docs/spec.md) · [변경 내역](../../CHANGELOG.md)

## 갤러리 체험하기

Node.js 22.15 이상과 npm을 사용해 저장소 루트에서 다음 명령을 실행하세요. 첫 번째 명령은 의존성 패키지를 다운로드합니다. 빌드하면 라이브러리, 디자인 도구용 플러그인, 로컬 갤러리가 생성됩니다.

```sh
npm ci
npm run build
npm run preview
```

터미널에 표시된 URL 끝에 `?theme=night#proof`를 붙여 브라우저에서 여세요. 데모에서는 가상 데이터를 사용합니다. API 키나 모델은 필요하지 않습니다.

**어떤 종류의 인쇄물에 종이를 가장 많이 썼을까요?** **Proof room**의 **Production mix**에서 날짜를 선택하세요. 차트 아래의 순위와 Folio 옆의 날짜가 함께 바뀝니다. **Counts**에서 **Share**로 전환해 바쁜 날과 한가한 날의 인쇄물 종류별 비중을 비교해 보세요. **Summarise day** → **Send**를 선택하면 그날 사용한 용지의 총 매수와 용지를 가장 많이 쓴 인쇄물 종류를 확인할 수 있습니다. 이어서 **Save proof** → **Send**를 선택해 교정쇄 초안을 검토하세요.

**⌘K** 또는 **Ctrl+K**를 누르면 다른 예제로 이동하거나 테마를 바꾸거나 **Paper**와 **Compact** 사이를 전환할 수 있습니다. **Components**에서 **Source**를 열면 코드가 보입니다. **Tokens**에서는 현재 적용된 색상 팔레트와 각종 스케일을 확인할 수 있습니다.

## 직접 조작해 볼 수 있는 예제 6가지

[![Paper Studies 보기: Daybreak, Afterimage, Tiled garden](../paper-studies.jpg)](../previews/showcase.png)

데모 이름을 클릭하면 데스크톱 화면 캡처가 열립니다. 모바일 화면은 마지막 열의 링크로 확인하세요.

| 데모 | 해 볼 작업 | 모바일 |
| --- | --- | --- |
| [Proof room](../../docs/previews/proof.png) | **Check stock** → **Send**를 선택한 뒤 실패한 도구 호출을 다시 시도하세요. | [Night](../../docs/previews/mobile-proof.png) |
| [Print studio](../../docs/previews/admin.png) | 상태별로 필터링하고 인쇄 작업을 여러 개 선택해 한꺼번에 업데이트하세요. | [Night](../../docs/previews/mobile-admin.png) |
| [Run explorer](../../docs/previews/lab.png) | 이미지 캡션 생성 과정을 재생하고 개별 단계를 살펴본 뒤 두 평가 결과를 비교하세요. | [Pop](../../docs/previews/mobile-lab.png) |
| [Paper Studies](../../docs/previews/showcase.png) | 인쇄 작품 한 점을 저장하고 컬렉션을 필터링하세요. | [Pop](../../docs/previews/mobile-showcase.png) |
| [Side B](../../docs/previews/records.png) | 합성 음원 4초 분량을 미리 들어 보세요. | [Mono](../../docs/previews/mobile-records.png) |
| [Open Studio](../../docs/previews/workshops.png) | 워크숍을 필터링하고 그날 일정에 세션 하나를 추가하세요. | [Night](../../docs/previews/mobile-workshops.png) |

<details>
<summary>레이아웃 비교, 작업 내보내기, 오프라인 작업</summary>

미리 보기 URL 끝에 `?layout=press&theme=pop#admin`을 붙이세요. **Press**(구분선으로 나눈 섹션과 그리드)와 **Cards**(패널과 도넛 차트) 사이를 전환해 보세요. 선택한 기간과 대기열, 편집 내용은 그대로 유지됩니다. CSV에는 조건에 맞는 모든 행이 포함됩니다. 용지 입고 내역은 대기열과 별개로 관리됩니다.

**Notifications**에서 **Keep available offline**을 선택하세요. **Ready offline**이 표시될 때까지 기다렸다가 같은 브라우저에서 동일한 URL을 다시 여세요. 이 옵션을 끄면 캐시된 미리 보기가 삭제됩니다. 페이지를 새로 고치면 작업, 입고 내역, 활동 기록, 받은 편지함, 데스크톱 알림이 초기화됩니다. 브라우저는 화면 표시 설정을 기억하며 알림 권한도 유지할 수 있습니다. [오프라인 동작 방식](../../docs/guide.md#feedback-and-offline-use)

</details>

## 앱에서 Overprint 사용하기

**HTML과 CSS.** `dist/library/overprint.css`와 글꼴 두 개, 각 글꼴의 라이선스 파일을 함께 복사하세요. 스타일시트를 불러온 뒤 컨테이너에 `class="op overprint-pop"`을 추가하세요. 회색조에는 `overprint-mono`를, 짙은 자주색에는 `overprint-night`를 사용하세요. [HTML 예제](../../site/native.html)는 JavaScript 없이도 동작합니다.

**SolidJS.** 이 저장소에서 `npm pack`을 실행하세요. 생성된 로컬 압축 파일과 `solid-js@^1.9`를 앱에 설치하세요. Solid 진입점에는 브라우저용으로 컴파일된 컴포넌트 52개가 모두 포함되어 있습니다. 다음 예제는 교정쇄 24건 중 17건이 승인된 상태를 보여 줍니다.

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

**React, Vue, Svelte.** 같은 압축 파일과 Solid 런타임을 설치하세요. CSS는 한 번만 가져오면 됩니다. 세 어댑터 모두 `Surface`, `Button`, `NetworkGraph`, `TraceWaterfall`, `ContextMeter`, `EvalMatrix`, `ChatTranscript`, `ChatComposer`, `ToolCall`, `ApprovalPrompt`의 10개 컴포넌트를 제공합니다.

- [React 19와 React DOM 19](../../site/hosts/react.ts): `@vincentkoc/overprint/react`
- [Vue 3.5](../../site/hosts/vue.ts): `@vincentkoc/overprint/vue`
- [Svelte 5](../../site/hosts/svelte.svelte): `@vincentkoc/overprint/svelte`

[토큰 및 TSX 컴파일러](../../docs/guide.md#choose-your-entry-point), [Figma 플러그인](../../docs/guide.md#design-tools), [MCP를 통한 로컬 컴포넌트 검색](../../docs/guide.md#agent-tools)에 관한 자세한 내용은 통합 가이드를 참고하세요.

## 변경 사항 검증하기

Playwright용 Chromium을 다운로드한 다음 검사를 실행하세요. 패키지 테스트에서는 압축 파일을 배포하지 않고 로컬에 설치합니다.

```sh
npx playwright install chromium
npm run check
```

비교 기준 이미지는 macOS에서 캡처했습니다. 이미지를 갱신하기 전에 글꼴 렌더링 차이를 살펴보세요. 자동 검사만으로는 [스크린 리더를 사용한 단계별 확인](../../docs/guide.md#screen-reader-walkthrough)을 대신할 수 없습니다.

저장소와 npm 패키지는 비공개로 유지됩니다.

[MIT 라이선스](../../LICENSE-MIT) · [제3자 고지 사항](../../NOTICE.md) · [기여 가이드](../../CONTRIBUTING.md)
