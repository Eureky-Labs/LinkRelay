<p align="center">
  <img src="../../linkrelay/icons/icon-128.png" width="72" height="72" alt="">
</p>

<h1 align="center">LinkRelay – 경로의 창에서 링크 열기</h1>

<p align="center">
  <sub>제작:</sub>&nbsp;
  <a href="https://eurekylabs.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../linkrelay/icons/maker/eureky-labs-reverse.svg"><img src="../../linkrelay/icons/maker/eureky-labs-color.svg" height="22" align="absmiddle" alt="Eureky Labs"></picture></a>
</p>

<p align="center">
  브라우저 창 하나에서 링크를 클릭하면, 고른 창에서 열려요.<br>
  클릭한 페이지는 그대로 남아 있어요.
</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/kflaicgnamhmgffflgcaepgmfcibkadj"><img src="https://img.shields.io/chrome-web-store/v/kflaicgnamhmgffflgcaepgmfcibkadj?label=Chrome%20Web%20Store&color=2f6fed" alt="Chrome Web Store"></a>
  <a href="https://microsoftedge.microsoft.com/addons/detail/hpdndacppbgpnhfgedpnjpehmbmjjhli"><img src="https://img.shields.io/badge/dynamic/json?label=Edge%20Add-ons&prefix=v&query=%24.version&color=2f6fed&url=https%3A%2F%2Fmicrosoftedge.microsoft.com%2Faddons%2Fgetproductdetailsbycrxid%2Fhpdndacppbgpnhfgedpnjpehmbmjjhli" alt="Microsoft Edge Add-ons"></a>
  <a href="https://addons.mozilla.org/firefox/addon/linkrelay/"><img src="https://img.shields.io/amo/v/linkrelay?label=Firefox%20Add-ons&color=2f6fed" alt="Firefox Add-ons"></a>
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/license-GPL--3.0--only-blue" alt="라이선스: GPL-3.0-only"></a>
  <img src="https://img.shields.io/badge/Chrome%20%7C%20Edge-116%2B-2f6fed" alt="Chrome 및 Edge 116 이상">
  <img src="https://img.shields.io/badge/Manifest-V3-2f6fed" alt="Manifest V3">
  <img src="https://img.shields.io/badge/languages-12-2f6fed" alt="12개 인터페이스 언어">
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <a href="README.id.md">Bahasa Indonesia</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.it.md">Italiano</a> ·
  <a href="README.pt-BR.md">Português (Brasil)</a> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.ja.md">日本語</a> ·
  <b>한국어</b> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="README.zh-TW.md">繁體中文</a>
</p>

<p align="center"><sub>이 문서는 영어 <a href="../../README.md">English README</a>의 번역이에요. 내용이 다르면 영어판이 최신이에요.</sub></p>

<p align="center">
  <img src="../../docs/media/lr-demo.gif" width="720" alt="LinkRelay 동작 모습: “Window 1”에서 LinkRelay 패널이 링크를 “Window 2”로 보내도록 설정되어 있고, “Window 1”에서 “How tide tables are made”를 클릭하면 “Window 2”에 새 탭으로 열리며 “Window 1”은 그대로 남아 있어요.">
</p>

검색 결과, 읽을 거리 목록, 문서는 한 창에 두고 링크는 모두 다른 창에서 읽어 보세요. 두 번째 모니터나 메모 옆, 또는 지금 작업 중인 창 어디든 괜찮아요. LinkRelay는 Chrome과 Microsoft Edge용 확장 프로그램이에요. 모든 것이 브라우저 안에서만 동작하고, 계정도 분석도 없으며, 자체적으로 네트워크 요청을 보내지도 않아요.

## 설치

**Chrome 웹 스토어:** [Chrome에 LinkRelay 추가](https://chromewebstore.google.com/detail/kflaicgnamhmgffflgcaepgmfcibkadj).

Chrome의 향상된 보호(Enhanced protection)가 켜져 있으면 설치할 때 “This extension is not trusted by Enhanced Safe Browsing”라는 경고가 뜰 수 있어요. 새 개발자의 확장 프로그램은 스토어 정책을 몇 달 동안 지켜야 이 경고가 사라져요([Chrome 고객센터](https://support.google.com/chrome/answer/2664769?hl=ko)). **Continue to install**을 선택하면 LinkRelay가 추가돼요.

**Microsoft Edge 추가 기능:** [Edge에 LinkRelay 추가](https://microsoftedge.microsoft.com/addons/detail/hpdndacppbgpnhfgedpnjpehmbmjjhli).

**Firefox 부가 기능:** [Firefox에 LinkRelay 추가](https://addons.mozilla.org/firefox/addon/linkrelay/).

**소스에서 설치**(Chrome 또는 Edge 116 이상):

1. 이 저장소를 내려받아(Code → Download ZIP) 압축을 풀거나, `git clone`으로 가져오세요.
2. `chrome://extensions`(Edge는 `edge://extensions`)를 열고 **개발자 모드**를 켜세요.
3. **압축해제된 확장 프로그램을 로드합니다**를 클릭하고 `linkrelay` 폴더(`manifest.json`이 들어 있는 폴더)를 선택하세요.
4. 도구 모음의 퍼즐 아이콘 메뉴에서 LinkRelay를 고정하세요.

## 사용 방법

1. 브라우저 창을 두 개 여세요.
2. 읽을 창에서 웹사이트를 열고 LinkRelay 아이콘을 클릭하세요(또는 <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>L</kbd>을 누르세요).
3. 링크를 열 창을 고른 다음 **링크 보내기 시작**을 누르세요.
4. 링크를 클릭하면 다른 창에서 열려요. 이 탭의 링크를 보내는 동안에는 아이콘에 **ON**이 표시돼요.

<p align="center">
  <img src="../../store-assets/store-2-setup.png" width="640" alt="LinkRelay 패널: “Off for this tab”, “This tab” / “Whole window” 전환 스위치, 대상으로 선택된 “Window 2”, “Start sending links” 버튼.">
</p>

## 기능

- **탭 하나 또는 창 전체.** 이 탭의 링크만 보내거나, 창에 있는 모든 탭의 링크를 보낼 수 있어요. 허용한 사이트라면 나중에 연 탭도 포함돼요.
- **새 탭 또는 탭 하나 재사용.** 링크마다 새 탭으로 열거나, 다른 창의 탭 하나를 계속 사용할 수 있어요. 다른 탭은 건드리지 않아요.
- **지금 있던 곳에 그대로.** 새 탭으로 이동할지, 그 창을 맨 앞으로 가져올지 선택할 수 있어요.
- **창 이름 지정.** “창 2”를 “리서치”로 바꿀 수 있어요.
- 한 번의 클릭으로 **모두 일시중지**. 잠시 링크를 평소처럼 열고 싶을 때 써요.
- **사이트 목록.** 특정 사이트를 허용하거나 차단할 수 있고, 목록에 넣은 사이트에서만 링크를 보내게 할 수도 있어요.
- **평소 클릭은 그대로.** Ctrl 클릭, Cmd 클릭, 가운데 클릭, 오른쪽 클릭, 다운로드 링크는 평소처럼 동작해요.
- **일부 링크는 항상 다른 창에서 열기.** `google.com/maps` 같은 사이트를 목록에 넣으면, 경로를 시작하지 않아도 어느 페이지에서든 그 사이트로 가는 링크가 다른 창에서 열려요. 또는 모든 링크를 그쪽으로 보낼 사이트를 목록에 넣을 수도 있어요.
- **Alt+Shift+클릭**(Mac에서는 ⌥⇧+클릭)하면 링크 하나를 다른 창에서 열어요.
- **오른쪽 클릭 메뉴(선택):** “경로의 창에서 링크 열기”.
- **12개 언어:** English, Bahasa Indonesia, Deutsch, Español, Français, Italiano, Português (Brasil), Русский, 日本語, 한국어, 简体中文, 繁體中文. 인터페이스는 브라우저 언어를 따르며, 설정에서 직접 고를 수도 있어요.
- **라이트 모드와 다크 모드**, 그리고 여섯 가지 도구 모음 아이콘 색상.

## 개인정보 보호와 권한

LinkRelay는 클릭한 링크나 방문 기록을 저장하지 않고, 어디로도 아무것도 보내지 않아요. 경로는 세션 메모리에만 보관되고 브라우저를 닫으면 사라져요. 자세한 내용은 [PRIVACY.md](../../linkrelay/PRIVACY.md)와 [SECURITY.md](../../linkrelay/SECURITY.md)에 있어요.

| 권한 | 이유 |
|---|---|
| `activeTab` | 아이콘을 클릭하면 그 탭에 임시로 액세스할 수 있게 되어, 그 탭의 링크 클릭을 보낼 수 있어요. |
| `scripting` | 설정한 탭에 클릭 리스너를 추가해요. 클릭한 링크의 주소만 읽어요. |
| `storage` | 경로를 세션 메모리에 보관하고, 설정을 이 기기에 저장해요. |
| `contextMenus` *(선택)* | 설정에서 오른쪽 클릭 메뉴를 켠 경우에만 필요해요. |
| 사이트 액세스 *(선택)* | 설치 확인 창에는 나오지 않아요. 설치 후 열리는 시작 페이지에서 LinkRelay가 왜 필요로 하는지, 그리고 그것으로 무엇을 하지 않는지 설명한 다음 모든 웹사이트를 요청해요. **나중에**를 고를 수도 있어요. 사이트에서 **항상 허용**을 골라 한 사이트만 허용하거나, 설정에서 모든 웹사이트를 허용해 창의 모든 탭에서 링크를 보낼 수도 있어요. 언제든 삭제할 수 있어요. |

## 언어

인터페이스는 12개 언어로 제공돼요. 영어, 중국어, 일본어 외의 번역은 새로 만든 것이라 아직 원어민의 검토를 받지 못했어요. 수정 제안을 언제든 환영해요. `linkrelay/lib/locales/<language>.js`에 대해 issue나 pull request를 열어 주세요. 새 언어를 추가하는 방법은 [CONTRIBUTING.md](../../CONTRIBUTING.md)에 설명되어 있어요.

## 개발

빌드 단계도 없고 런타임 의존성도 없어요. `linkrelay` 폴더가 곧 확장 프로그램이에요. Node.js 22 이상은 테스트와 도구를 쓸 때만 필요해요.

```sh
cd linkrelay
npm test          # 단위 테스트와 통합 테스트 (node:test, 가짜 chrome.* API 사용)
npm run check     # 구문 및 manifest 검사
npm run package   # Chrome 웹 스토어용 dist/linkrelay-<version>.zip 생성
```

`linkrelay/TESTING.md`에는 자동 테스트가 다루는 범위와 실제 브라우저에서 직접 확인하는 체크리스트가 있어요. 자세한 사용 안내(배지 상태, 사이트 액세스, 규칙 우선순위, 알려진 제한 사항)는 [`linkrelay/README.md`](../../linkrelay/README.md)에, 처음 작성한 제품 명세는 [`LinkRelay.md`](../../LinkRelay.md)에 있어요.

```
linkrelay/            확장 프로그램 본체 (이 폴더를 압축해제된 상태로 로드)
├── manifest.json
├── background.js     service worker
├── content.js        경로가 설정된 탭에 주입되는 클릭 리스너
├── popup.*  options.*  welcome.*  ui.css
├── lib/              라우팅, 상태, 권한, i18n, locales/
├── _locales/         manifest 문자열 (12개 언어)
├── tests/            node:test 테스트 모음과 실제 브라우저 스모크 테스트
└── tools/            검사 및 패키징 스크립트
store-assets/         Chrome 웹 스토어 스크린샷과 홍보 이미지
docs/media/           데모 및 환영 영상과 그 원본
docs/store/           스토어 등록 정보, 권한 사유, 개인정보 관련 답변
```

## 기여하기

버그 신고, 번역, pull request를 환영해요. 먼저 [CONTRIBUTING.md](../../CONTRIBUTING.md)를 읽어 주세요. LinkRelay에는 일부러 지키는 규칙이 몇 가지 있어요. 네트워크 요청을 보내지 않고, 분석을 하지 않고, 원격 코드를 쓰지 않고, 필요하지 않은 권한은 요청하지 않아요.

## 라이선스

Copyright (C) 2026 Eureky Labs

LinkRelay는 자유 소프트웨어예요. 자유 소프트웨어 재단이 공표한 GNU General Public License 버전 3(GPL-3.0-only)의 조건에 따라 재배포하거나 수정할 수 있어요. 유용하게 쓰이길 바라며 배포하지만, 상품성이나 특정 목적에 대한 적합성에 대한 묵시적 보증을 포함해 어떠한 보증도 하지 않아요. 자세한 내용은 [LICENSE](../../LICENSE)를 참고하세요. 이 단락은 라이선스를 한국어로 풀어 쓴 설명이고, 공식 효력이 있는 것은 LICENSE 파일의 영어 원문이에요.

Eureky Labs 이름과 로고는 Eureky Labs의 상표이며 GPL 적용 대상이 아니에요. 자세한 내용은 [TRADEMARKS.md](../../TRADEMARKS.md)를 참고하세요.

서드파티 자료:

- 포함된 [Inter](https://rsms.me/inter/) 글꼴은 SIL Open Font License 1.1을 따라요([`linkrelay/fonts/OFL.txt`](../../linkrelay/fonts/OFL.txt)).
- `linkrelay/lib/icons.js`의 UI 아이콘은 [Lucide](https://lucide.dev)에서 가져왔어요(ISC License).
- 데모, 스크린샷, 환영 영상은 [Stageshow](https://github.com/benjitaylor/skills) 키트(MIT License)로 만들었어요. 원본은 [`docs/media/source/`](../../docs/media/source/)에 있어요.
