<p align="center">
  <img src="../../linkrelay/icons/icon-128.png" width="72" height="72" alt="">
</p>

<h1 align="center">LinkRelay – 在另一个窗口打开链接</h1>

<p align="center">
  <a href="https://eurekylabs.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../linkrelay/icons/maker/eureky-labs-reverse.svg"><img src="../../linkrelay/icons/maker/eureky-labs-color.svg" height="22" align="absmiddle" alt="Eureky Labs"></picture></a>
  &nbsp;<sub>出品</sub>
</p>

<p align="center">
  在一个浏览器窗口里点击链接，链接会在你指定的窗口中打开。<br>
  你点击的那个页面则保持原样。
</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/kflaicgnamhmgffflgcaepgmfcibkadj"><img src="https://img.shields.io/chrome-web-store/v/kflaicgnamhmgffflgcaepgmfcibkadj?label=Chrome%20Web%20Store&color=2f6fed" alt="Chrome Web Store"></a>
  <a href="https://microsoftedge.microsoft.com/addons/detail/hpdndacppbgpnhfgedpnjpehmbmjjhli"><img src="https://img.shields.io/badge/dynamic/json?label=Edge%20Add-ons&prefix=v&query=%24.version&color=2f6fed&url=https%3A%2F%2Fmicrosoftedge.microsoft.com%2Faddons%2Fgetproductdetailsbycrxid%2Fhpdndacppbgpnhfgedpnjpehmbmjjhli" alt="Microsoft Edge Add-ons"></a>
  <a href="https://addons.mozilla.org/firefox/addon/linkrelay/"><img src="https://img.shields.io/amo/v/linkrelay?label=Firefox%20Add-ons&color=2f6fed" alt="Firefox Add-ons"></a>
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/license-GPL--3.0--only-blue" alt="许可证：GPL-3.0-only"></a>
  <img src="https://img.shields.io/badge/Chrome%20%7C%20Edge-116%2B-2f6fed" alt="支持 Chrome 和 Edge 116 及以上版本">
  <img src="https://img.shields.io/badge/Manifest-V3-2f6fed" alt="Manifest V3">
  <img src="https://img.shields.io/badge/languages-12-2f6fed" alt="12 种界面语言">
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
  <b>简体中文</b> ·
  <a href="README.zh-TW.md">繁體中文</a>
</p>

<p align="center"><sub>这是英文版 <a href="../../README.md">English README</a> 的翻译。如果内容有出入，请以英文版为准。</sub></p>

<p align="center">
  <img src="../../docs/media/lr-demo.gif" width="720" alt="LinkRelay 实际效果：在“Window 1”中，LinkRelay 面板设置为把链接发送到“Window 2”；在“Window 1”中点击“How tide tables are made”，该链接会在“Window 2”中以新标签页打开，而“Window 1”保持原样。">
</p>

把搜索结果、阅读列表或文档放在一个窗口里，所有链接都在另一个窗口中阅读：可以是第二块显示器、笔记旁边，或者你正在工作的窗口。LinkRelay 是适用于 Chrome 和 Microsoft Edge 的扩展程序。它完全在你的浏览器内运行：无需账号，没有统计分析，也不会自行发出任何网络请求。

## 安装

**Chrome 应用商店：** [将 LinkRelay 添加到 Chrome](https://chromewebstore.google.com/detail/kflaicgnamhmgffflgcaepgmfcibkadj)。

如果 Chrome 开启了增强型保护（Enhanced protection），安装时可能会显示「This extension is not trusted by Enhanced Safe Browsing」。新开发者的扩展程序在遵守商店政策满几个月之前，Chrome 都会这样提示（[Chrome 帮助](https://support.google.com/chrome/answer/2664769?hl=zh-Hans)）。选择**Continue to install**即可添加 LinkRelay。

**Microsoft Edge 加载项：** [获取适用于 Edge 的 LinkRelay](https://microsoftedge.microsoft.com/addons/detail/hpdndacppbgpnhfgedpnjpehmbmjjhli)。

**Firefox 附加组件：** [将 LinkRelay 添加到 Firefox](https://addons.mozilla.org/firefox/addon/linkrelay/)。

**从源码安装**（Chrome 或 Edge 116 及以上）：

1. 下载本仓库（Code → Download ZIP）并解压，或者用 `git clone` 克隆下来。
2. 打开 `chrome://extensions`（Edge 中是 `edge://extensions`），并打开**开发者模式**。
3. 点击**加载已解压的扩展程序**，选择 `linkrelay` 文件夹（包含 `manifest.json` 的那个）。
4. 在工具栏的拼图图标菜单中，把 LinkRelay 固定下来。

## 使用方法

1. 打开两个浏览器窗口。
2. 在你用来阅读的窗口中打开一个网站，点击 LinkRelay 图标（或按 <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>L</kbd>）。
3. 选择链接要在哪个窗口中打开，然后点击**开始转发链接**。
4. 点击链接，它就会在另一个窗口中打开。只要这个标签页的链接正在被转发，图标上就会显示 **ON**。

<p align="center">
  <img src="../../store-assets/store-2-setup.png" width="640" alt="LinkRelay 面板：“Off for this tab”、“This tab”/“Whole window”切换开关、选为目标的“Window 2”，以及“Start sending links”按钮。">
</p>

## 功能

- **单个标签页或整个窗口。** 可以只转发此标签页的链接，也可以转发窗口内所有标签页的链接，包括之后在你已允许的网站上打开的标签页。
- **新标签页或重复使用同一个标签页。** 每个链接都打开一个新标签页，或者始终用另一个窗口中的同一个标签页打开。其他标签页完全不会被动到。
- **留在原地。** 可以选择是否切换到新标签页，以及是否把那个窗口置于最前。
- **可命名的窗口**，让“窗口 2”变成“调研”。
- 一键**全部暂停**，需要让链接暂时正常打开时很方便。
- **网站列表。** 允许或屏蔽特定网站，或者只转发你列入列表的网站的链接。
- **普通点击保持不变。** Ctrl 点击、Cmd 点击、鼠标中键、右键和下载链接都照常工作。
- **始终在另一个窗口中打开部分链接。** 把 `google.com/maps` 之类的网站加入列表，指向它们的链接就会在任何页面上都在另一个窗口中打开，无需先设置转发规则。也可以列出所有链接都要转到那里的网站。
- **Alt+Shift+点击**（Mac 上为 ⌥⇧+点击）可在另一个窗口中打开单个链接。
- **可选的右键菜单：**“在转发的窗口中打开链接”。
- **12 种语言：** English、Bahasa Indonesia、Deutsch、Español、Français、Italiano、Português (Brasil)、Русский、日本語、한국어、简体中文、繁體中文。界面会跟随浏览器的语言，也可以在“设置”中自行选择。
- **浅色和深色模式**，以及六种工具栏图标颜色。

## 隐私与权限

LinkRelay 不会保存你点击的链接或浏览记录，也不会把任何数据发送到任何地方。转发规则只保存在会话内存中，关闭浏览器后就会结束。详细说明见 [PRIVACY.md](../../linkrelay/PRIVACY.md) 和 [SECURITY.md](../../linkrelay/SECURITY.md)。

| 权限 | 用途 |
|---|---|
| `activeTab` | 点击图标会临时获得该标签页的访问权限，这样才能转发该标签页中的链接点击。 |
| `scripting` | 在你设置的标签页中添加点击监听器。它只会读取你所点击链接的地址。 |
| `storage` | 把转发规则保存在会话内存中，并把你的设置保存在这台设备上。 |
| `contextMenus` *（可选）* | 只有在你于“设置”中打开右键菜单时才需要。 |
| 网站访问权限 *（可选）* | 不在安装提示中。安装后打开的欢迎页会说明 LinkRelay 为什么需要它、又不会用它做什么，然后请求所有网站的访问权限；你可以选择**暂不**。你也可以通过**始终允许**只允许某个网站，或在“设置”中允许所有网站（让窗口内每个标签页都能转发链接）。你可以随时移除。 |

## 语言

界面提供 12 种语言。除英语、中文和日语之外，其他语言的翻译都是新的，还没有请母语者审校，所以非常欢迎你指正：请针对 `linkrelay/lib/locales/<language>.js` 提交 issue 或 pull request。如何添加新语言，请参阅 [CONTRIBUTING.md](../../CONTRIBUTING.md)。

## 开发

没有构建步骤，也没有运行时依赖：`linkrelay` 文件夹本身就是扩展程序。只有运行测试和工具时才需要 Node.js 22 及以上版本。

```sh
cd linkrelay
npm test          # 单元测试和集成测试（node:test，使用模拟的 chrome.* API）
npm run check     # 语法和 manifest 检查
npm run package   # 生成 dist/linkrelay-<version>.zip，用于上传 Chrome 应用商店
```

`linkrelay/TESTING.md` 列出了自动化测试涵盖的内容，以及在真实浏览器中手动检查的清单。详细的使用说明（徽章状态、网站访问权限、规则优先级、已知限制）在 [`linkrelay/README.md`](../../linkrelay/README.md) 中，最初的产品规格在 [`LinkRelay.md`](../../LinkRelay.md) 中。

```
linkrelay/            扩展程序本体（以已解压方式加载这个文件夹）
├── manifest.json
├── background.js     service worker
├── content.js        注入到转发标签页中的点击监听器
├── popup.*  options.*  welcome.*  ui.css
├── lib/              转发、状态、权限、i18n 和 locales/
├── _locales/         manifest 的 12 种语言字符串
├── tests/            node:test 测试套件和真实浏览器的冒烟测试
└── tools/            检查和打包脚本
store-assets/         Chrome 应用商店的屏幕截图和宣传图
docs/media/           演示和欢迎视频，以及它们的源文件
docs/store/           商店页面内容、权限说明、隐私问卷答案
```

## 参与贡献

欢迎报告 bug、贡献翻译和提交 pull request。请先阅读 [CONTRIBUTING.md](../../CONTRIBUTING.md)。LinkRelay 刻意遵守几条规则：不发出网络请求、不做统计分析、不加载远程代码，也不申请用不到的权限。

## 许可证

Copyright (C) 2026 Eureky Labs

LinkRelay 是自由软件：你可以依据自由软件基金会发布的 GNU General Public License 第 3 版（GPL-3.0-only）的条款，重新分发或修改本软件。我们希望它对你有用，但不提供任何担保，包括对适销性或特定用途适用性的默示担保。详见 [LICENSE](../../LICENSE)。本段是许可证的中文说明，具有法律效力的是 LICENSE 文件中的英文原文。

Eureky Labs 的名称与 logo 是 Eureky Labs 的商标，不在 GPL 授权范围内，详见 [TRADEMARKS.md](../../TRADEMARKS.md)。

第三方素材：

- 内置的 [Inter](https://rsms.me/inter/) 字体采用 SIL Open Font License 1.1（[`linkrelay/fonts/OFL.txt`](../../linkrelay/fonts/OFL.txt)）。
- `linkrelay/lib/icons.js` 中的界面图标来自 [Lucide](https://lucide.dev)（ISC License）。
- 演示、屏幕截图和欢迎视频是用 [Stageshow](https://github.com/benjitaylor/skills) 工具包制作的（MIT License），源文件在 [`docs/media/source/`](../../docs/media/source/) 中。
