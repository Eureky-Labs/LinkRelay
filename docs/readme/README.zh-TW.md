<p align="center">
  <img src="../../linkrelay/icons/icon-128.png" width="72" height="72" alt="">
</p>

<h1 align="center">LinkRelay – 在另一個視窗開啟連結</h1>

<p align="center">
  <a href="https://eurekylabs.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../linkrelay/icons/maker/eureky-labs-reverse.svg"><img src="../../linkrelay/icons/maker/eureky-labs-color.svg" height="22" align="absmiddle" alt="Eureky Labs"></picture></a>
  &nbsp;<sub>出品</sub>
</p>

<p align="center">
  在一個瀏覽器視窗裡點連結，連結會開在你指定的視窗。<br>
  你點擊的那個頁面則維持原樣。
</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/kflaicgnamhmgffflgcaepgmfcibkadj"><img src="https://img.shields.io/chrome-web-store/v/kflaicgnamhmgffflgcaepgmfcibkadj?label=Chrome%20Web%20Store&color=2f6fed" alt="Chrome Web Store"></a>
  <a href="https://microsoftedge.microsoft.com/addons/detail/hpdndacppbgpnhfgedpnjpehmbmjjhli"><img src="https://img.shields.io/badge/dynamic/json?label=Edge%20Add-ons&prefix=v&query=%24.version&color=2f6fed&url=https%3A%2F%2Fmicrosoftedge.microsoft.com%2Faddons%2Fgetproductdetailsbycrxid%2Fhpdndacppbgpnhfgedpnjpehmbmjjhli" alt="Microsoft Edge Add-ons"></a>
  <a href="https://addons.mozilla.org/firefox/addon/linkrelay/"><img src="https://img.shields.io/amo/v/linkrelay?label=Firefox%20Add-ons&color=2f6fed" alt="Firefox Add-ons"></a>
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/license-GPL--3.0--only-blue" alt="授權條款：GPL-3.0-only"></a>
  <img src="https://img.shields.io/badge/Chrome%20%7C%20Edge-116%2B-2f6fed" alt="支援 Chrome 與 Edge 116 以上版本">
  <img src="https://img.shields.io/badge/Manifest-V3-2f6fed" alt="Manifest V3">
  <img src="https://img.shields.io/badge/languages-12-2f6fed" alt="12 種介面語言">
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
  <a href="README.ko.md">한국어</a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <b>繁體中文</b>
</p>

<p align="center"><sub>這是英文版 <a href="../../README.md">English README</a> 的翻譯。若內容有出入，請以英文版為準。</sub></p>

<p align="center">
  <img src="../../docs/media/lr-demo.gif" width="720" alt="LinkRelay 實際操作：在「Window 1」中，LinkRelay 面板設為把連結傳送到「Window 2」；在「Window 1」點擊「How tide tables are made」，該連結會在「Window 2」開成新分頁，而「Window 1」維持原樣。">
</p>

把搜尋結果、閱讀清單或技術文件留在一個視窗，所有連結都在另一個視窗閱讀：可以是第二個螢幕、筆記旁邊，或是你正在工作的視窗。LinkRelay 是適用於 Chrome 與 Microsoft Edge 的擴充功能。它完全在你的瀏覽器內執行：不需要帳號、沒有分析追蹤，也不會自行發出任何網路請求。

## 安裝

**Chrome 線上應用程式商店：** [將 LinkRelay 新增至 Chrome](https://chromewebstore.google.com/detail/kflaicgnamhmgffflgcaepgmfcibkadj)。

如果 Chrome 開啟了強化保護（Enhanced protection），安裝時可能會顯示「This extension is not trusted by Enhanced Safe Browsing」。新開發者的擴充功能在遵守商店政策滿幾個月之前，Chrome 都會這樣提示（[Chrome 說明](https://support.google.com/chrome/answer/2664769?hl=zh-Hant)）。選擇**Continue to install**即可新增 LinkRelay。

**Microsoft Edge 附加元件：** [取得 Edge 版 LinkRelay](https://microsoftedge.microsoft.com/addons/detail/hpdndacppbgpnhfgedpnjpehmbmjjhli)。

**Firefox 附加元件：** [將 LinkRelay 新增至 Firefox](https://addons.mozilla.org/firefox/addon/linkrelay/)。

**從原始碼安裝**（Chrome 或 Edge 116 以上）：

1. 下載這個儲存庫（Code → Download ZIP）並解壓縮，或用 `git clone` 複製下來。
2. 開啟 `chrome://extensions`（Edge 則是 `edge://extensions`），並開啟**開發人員模式**。
3. 按一下**載入未封裝項目**，選擇 `linkrelay` 資料夾（裡面有 `manifest.json` 的那個）。
4. 在工具列的拼圖圖示選單中，把 LinkRelay 釘選起來。

## 使用方式

1. 開啟兩個瀏覽器視窗。
2. 在你閱讀用的視窗中開啟一個網站，按一下 LinkRelay 圖示（或按 <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>L</kbd>）。
3. 選擇連結要開在哪個視窗，然後按下**開始轉送連結**。
4. 點擊連結，它就會在另一個視窗開啟。只要這個分頁的連結正在轉送，圖示上就會顯示 **ON**。

<p align="center">
  <img src="../../store-assets/store-2-setup.png" width="640" alt="LinkRelay 面板：「Off for this tab」、「This tab」/「Whole window」切換開關、選為目的地的「Window 2」，以及「Start sending links」按鈕。">
</p>

## 功能

- **單一分頁或整個視窗。** 可以只轉送這個分頁的連結，也可以轉送視窗內所有分頁的連結，包含之後在你已允許的網站上開啟的分頁。
- **新分頁或重複使用同一個分頁。** 每個連結都開一個新分頁，或是固定用另一個視窗中的同一個分頁開啟。其他分頁完全不會被動到。
- **留在原地。** 可以選擇是否切換到新分頁，以及是否把那個視窗帶到最前面。
- **可命名的視窗**，讓「視窗 2」變成「研究」。
- 一鍵**全部暫停**，需要讓連結暫時照常開啟時很方便。
- **網站清單。** 允許或封鎖特定網站，或只轉送你列入清單的網站的連結。
- **一般的點擊維持原樣。** Ctrl 點擊、Cmd 點擊、滑鼠中鍵、右鍵和下載連結都照常運作。
- **一律在另一個視窗開啟部分連結。** 把 `google.com/maps` 之類的網站加入清單，指向它們的連結在任何頁面上都會在另一個視窗開啟，不必先設定轉送。也可以列出所有連結都要轉到那裡的網站。
- **Alt+Shift+點擊**（Mac 上為 ⌥⇧+點擊）可在另一個視窗開啟單一連結。
- **選用的右鍵選單：**「在轉送的視窗中開啟連結」。
- **12 種語言：** English、Bahasa Indonesia、Deutsch、Español、Français、Italiano、Português (Brasil)、Русский、日本語、한국어、简体中文、繁體中文。介面會跟隨瀏覽器的語言，也可以在「設定」中自行選擇。
- **淺色與深色模式**，以及六種工具列圖示顏色。

## 隱私與權限

LinkRelay 不會儲存你點擊的連結或瀏覽記錄，也不會把任何資料傳送到任何地方。轉送規則只存在工作階段的記憶體中，關閉瀏覽器就會結束。詳細說明請見 [PRIVACY.md](../../linkrelay/PRIVACY.md) 與 [SECURITY.md](../../linkrelay/SECURITY.md)。

| 權限 | 用途 |
|---|---|
| `activeTab` | 按一下圖示會暫時取得該分頁的存取權，這樣才能轉送該分頁的連結點擊。 |
| `scripting` | 在你設定的分頁中加入點擊監聽器。它只會讀取你所點擊連結的網址。 |
| `storage` | 把轉送規則保存在工作階段記憶體中，並把你的設定儲存在這台裝置上。 |
| `contextMenus` *（選用）* | 只有在你於「設定」中開啟右鍵選單時才需要。 |
| 網站存取權 *（選用）* | 不在安裝提示中。安裝後開啟的歡迎頁會說明 LinkRelay 為什麼需要它、又不會用它做什麼，然後要求所有網站的存取權；你可以選擇**先不要**。你也可以透過**一律允許**只允許某個網站，或在「設定」中允許所有網站（讓視窗內每個分頁都能轉送連結）。你隨時可以移除。 |

## 語言

介面共有 12 種語言。除了英文、中文和日文之外，其他語言的翻譯都是新的，還沒有請母語人士審閱，所以非常歡迎你指正：請針對 `linkrelay/lib/locales/<language>.js` 開 issue 或送出 pull request。如何新增語言，請參考 [CONTRIBUTING.md](../../CONTRIBUTING.md)。

## 開發

沒有建置步驟，也沒有執行階段的相依套件：`linkrelay` 資料夾本身就是擴充功能。只有執行測試和工具時才需要 Node.js 22 以上。

```sh
cd linkrelay
npm test          # 單元與整合測試（node:test，使用模擬的 chrome.* API）
npm run check     # 語法與 manifest 檢查
npm run package   # 產生 dist/linkrelay-<version>.zip，供上傳 Chrome 線上應用程式商店
```

`linkrelay/TESTING.md` 列出自動化測試涵蓋的項目，以及在真實瀏覽器中手動檢查的清單。詳細的使用說明（徽章狀態、網站存取權、規則優先順序、已知限制）在 [`linkrelay/README.md`](../../linkrelay/README.md)，最初的產品規格則在 [`LinkRelay.md`](../../LinkRelay.md)。

```
linkrelay/            擴充功能本體（以未封裝項目載入這個資料夾）
├── manifest.json
├── background.js     service worker
├── content.js        注入到轉送分頁中的點擊監聽器
├── popup.*  options.*  welcome.*  ui.css
├── lib/              轉送、狀態、權限、i18n 與 locales/
├── _locales/         manifest 的 12 種語言字串
├── tests/            node:test 測試套件與真實瀏覽器的冒煙測試
└── tools/            檢查與打包腳本
store-assets/         Chrome 線上應用程式商店的螢幕截圖與宣傳圖
docs/media/           示範與歡迎影片，以及它們的原始檔
docs/store/           商店頁面內容、權限說明、隱私問卷答案
```

## 參與貢獻

歡迎回報 bug、貢獻翻譯和送出 pull request。請先閱讀 [CONTRIBUTING.md](../../CONTRIBUTING.md)。LinkRelay 刻意遵守幾條規則：不發出網路請求、不做分析追蹤、不載入遠端程式碼，也不要求用不到的權限。

## 授權

Copyright (C) 2026 Eureky Labs

LinkRelay 是自由軟體：你可以依照自由軟體基金會發布的 GNU General Public License 第 3 版（GPL-3.0-only）的條款，重新散布或修改本軟體。我們希望它對你有用，但不提供任何擔保，包括適銷性或特定用途適用性的默示擔保。詳見 [LICENSE](../../LICENSE)。本段為授權條款的中文說明，具法律效力的是 LICENSE 檔案中的英文原文。

Eureky Labs 的名稱與 logo 是 Eureky Labs 的商標，不在 GPL 授權範圍內，詳見 [TRADEMARKS.md](../../TRADEMARKS.md)。

第三方素材：

- 內含的 [Inter](https://rsms.me/inter/) 字型採用 SIL Open Font License 1.1（[`linkrelay/fonts/OFL.txt`](../../linkrelay/fonts/OFL.txt)）。
- `linkrelay/lib/icons.js` 中的介面圖示來自 [Lucide](https://lucide.dev)（ISC License）。
- 示範影片、螢幕截圖與歡迎影片是用 [Stageshow](https://github.com/benjitaylor/skills) 工具組製作的（MIT License），原始檔放在 [`docs/media/source/`](../../docs/media/source/)。
