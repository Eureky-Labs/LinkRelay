<p align="center">
  <img src="../../linkrelay/icons/icon-128.png" width="72" height="72" alt="">
</p>

<h1 align="center">LinkRelay – リンクを別のウィンドウで開く</h1>

<p align="center">
  <sub>開発：</sub>&nbsp;
  <a href="https://eurekylabs.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../linkrelay/icons/maker/eureky-labs-reverse.svg"><img src="../../linkrelay/icons/maker/eureky-labs-color.svg" height="22" align="absmiddle" alt="Eureky Labs"></picture></a>
</p>

<p align="center">
  ブラウザのあるウィンドウでリンクをクリックすると、選んだウィンドウで開きます。<br>
  クリックしたページは、そのまま残ります。
</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/kflaicgnamhmgffflgcaepgmfcibkadj"><img src="https://img.shields.io/chrome-web-store/v/kflaicgnamhmgffflgcaepgmfcibkadj?label=Chrome%20Web%20Store&color=2f6fed" alt="Chrome Web Store"></a>
  <a href="https://microsoftedge.microsoft.com/addons/detail/hpdndacppbgpnhfgedpnjpehmbmjjhli"><img src="https://img.shields.io/badge/dynamic/json?label=Edge%20Add-ons&prefix=v&query=%24.version&color=2f6fed&url=https%3A%2F%2Fmicrosoftedge.microsoft.com%2Faddons%2Fgetproductdetailsbycrxid%2Fhpdndacppbgpnhfgedpnjpehmbmjjhli" alt="Microsoft Edge Add-ons"></a>
  <a href="https://addons.mozilla.org/firefox/addon/linkrelay/"><img src="https://img.shields.io/amo/v/linkrelay?label=Firefox%20Add-ons&color=2f6fed" alt="Firefox Add-ons"></a>
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/license-GPL--3.0--only-blue" alt="ライセンス: GPL-3.0-only"></a>
  <img src="https://img.shields.io/badge/Chrome%20%7C%20Edge-116%2B-2f6fed" alt="Chrome と Edge 116 以降に対応">
  <img src="https://img.shields.io/badge/Manifest-V3-2f6fed" alt="Manifest V3">
  <img src="https://img.shields.io/badge/languages-12-2f6fed" alt="12 のインターフェース言語">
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
  <b>日本語</b> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="README.zh-TW.md">繁體中文</a>
</p>

<p align="center"><sub>これは英語版 <a href="../../README.md">English README</a> の翻訳です。内容が異なる場合は、英語版が最新です。</sub></p>

<p align="center">
  <img src="../../docs/media/lr-demo.gif" width="720" alt="LinkRelay の動作例: 「Window 1」で LinkRelay のパネルをリンクの転送先「Window 2」に設定し、「Window 1」で「How tide tables are made」をクリックすると、「Window 2」に新しいタブとして開き、「Window 1」はそのまま残ります。">
</p>

検索結果、読み物リスト、ドキュメントを片方のウィンドウに置いておき、リンクはすべてもう片方のウィンドウで読めます。2台目のモニター、メモの横、いま作業しているウィンドウなど、場所は自由です。LinkRelay は Chrome と Microsoft Edge 用の拡張機能です。すべてブラウザ内で動作し、アカウントも解析も不要で、拡張機能自身がネットワークリクエストを送ることもありません。

## インストール

**Chrome ウェブストア:** [LinkRelay を Chrome に追加](https://chromewebstore.google.com/detail/kflaicgnamhmgffflgcaepgmfcibkadj)。

Chrome の保護強化機能（Enhanced protection）がオンの場合、インストール時に「This extension is not trusted by Enhanced Safe Browsing」と表示されることがあります。新しいデベロッパーの拡張機能には、ストアのポリシーを数か月守るまでこの表示が出ます（[Chrome ヘルプ](https://support.google.com/chrome/answer/2664769?hl=ja)）。**Continue to install** を選ぶと LinkRelay を追加できます。

**Microsoft Edge アドオン:** [LinkRelay を Edge に追加](https://microsoftedge.microsoft.com/addons/detail/hpdndacppbgpnhfgedpnjpehmbmjjhli)。

**Firefox アドオン:** [LinkRelay を Firefox に追加](https://addons.mozilla.org/firefox/addon/linkrelay/)。

**ソースから**（Chrome または Edge 116 以降）:

1. このリポジトリをダウンロード（Code → Download ZIP）して展開するか、`git clone` で取得します。
2. `chrome://extensions`（Edge では `edge://extensions`）を開き、**デベロッパー モード**をオンにします。
3. **パッケージ化されていない拡張機能を読み込む**をクリックし、`linkrelay` フォルダ（`manifest.json` が入っているフォルダ）を選びます。
4. ツールバーのパズルのピースのメニューから、LinkRelay をピン留めします。

## 使い方

1. ブラウザのウィンドウを2つ開きます。
2. 読むほうのウィンドウでウェブサイトを開き、LinkRelay のアイコンをクリックします（または <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>L</kbd> を押します）。
3. リンクを開くウィンドウを選び、**リンクの転送を開始**を押します。
4. リンクをクリックします。もう片方のウィンドウで開き、このタブのリンクを転送している間は、アイコンに **ON** と表示されます。

<p align="center">
  <img src="../../store-assets/store-2-setup.png" width="640" alt="LinkRelay のパネル: 「Off for this tab」の表示、「This tab」/「Whole window」の切り替え、転送先に選ばれた「Window 2」、「Start sending links」ボタン。">
</p>

## 機能

- **1つのタブ、またはウィンドウ全体。** このタブだけ、またはウィンドウ内のすべてのタブからリンクを転送できます。許可したサイトであれば、あとから開いたタブも対象です。
- **新しいタブ、または1つのタブを使い回し。** リンクごとに新しいタブで開くか、もう片方のウィンドウの1つのタブを使い回します。ほかのタブには触れません。
- **いまの場所のまま。** 新しいタブに切り替えるかどうか、そのウィンドウを前面に表示するかどうかを選べます。
- **ウィンドウに名前を付けられます。** 「ウィンドウ 2」を「調査」にできます。
- **すべて一時停止**をワンクリックで。しばらくリンクを通常どおり開きたいときに使えます。
- **サイトの一覧。** 特定のサイトを許可またはブロックしたり、一覧に載せたサイトからだけリンクを転送したりできます。
- **通常のクリックはそのまま。** Ctrl クリック、Cmd クリック、中クリック、右クリック、ダウンロードリンクはいつもどおり動きます。
- **一部のリンクを常にもう一方のウィンドウで開けます。** `google.com/maps` のようなサイトを一覧に入れると、転送を開始しなくても、どのページからでもそのサイトへのリンクがもう一方のウィンドウで開きます。すべてのリンクをそちらで開きたいサイトを登録することもできます。
- **Alt+Shift+クリック**（Mac では ⌥⇧+クリック）で、1 つのリンクだけをもう一方のウィンドウで開けます。
- **右クリックメニュー（任意）:** 「転送先のウィンドウでリンクを開く」。
- **12 言語:** English、Bahasa Indonesia、Deutsch、Español、Français、Italiano、Português (Brasil)、Русский、日本語、한국어、简体中文、繁體中文。表示言語はブラウザの言語に合わせて切り替わり、「設定」で選ぶこともできます。
- **ライトモードとダークモード**、6色のツールバーアイコン。

## プライバシーと権限

LinkRelay は、クリックしたリンクや閲覧履歴を保存せず、どこにも何も送信しません。転送ルールはセッションのメモリ上にのみ保持され、ブラウザを閉じると終了します。詳しくは [PRIVACY.md](../../linkrelay/PRIVACY.md) と [SECURITY.md](../../linkrelay/SECURITY.md) をご覧ください。

| 権限 | 用途 |
|---|---|
| `activeTab` | アイコンをクリックすると、そのタブへ一時的にアクセスできるようになり、そのタブでのリンクのクリックを転送できます。 |
| `scripting` | 設定したタブにクリックのリスナーを追加します。読み取るのは、クリックしたリンクのアドレスだけです。 |
| `storage` | 転送ルールをセッションのメモリ上に保持し、設定をこの端末に保存します。 |
| `contextMenus` *（任意）* | 「設定」で右クリックメニューをオンにした場合のみ必要です。 |
| サイトへのアクセス *（任意）* | インストール時の確認には含まれません。インストール後に開くウェルカムページで、LinkRelayがなぜ必要とするのか、そして何をしないのかを説明したうえで、すべてのウェブサイトへのアクセスをお願いします。**今はしない**を選ぶこともできます。サイトで**常に許可**を選んで1つのサイトだけを許可することも、「設定」ですべてのウェブサイトを許可することもできます（ウィンドウ内のすべてのタブからリンクを転送するため）。いつでも削除できます。 |

## 言語

インターフェースは 12 言語に対応しています。英語、中国語、日本語以外の翻訳は新しく、まだネイティブスピーカーによる確認を受けていません。修正のご提案を歓迎します。`linkrelay/lib/locales/<language>.js` に対して issue または pull request をお寄せください。新しい言語の追加方法は [CONTRIBUTING.md](../../CONTRIBUTING.md) に書かれています。

## 開発

ビルド手順はなく、実行時の依存関係もありません。`linkrelay` フォルダがそのまま拡張機能です。Node.js 22 以降が必要なのは、テストとツールを使うときだけです。

```sh
cd linkrelay
npm test          # ユニットテストと統合テスト（node:test、偽の chrome.* API を使用）
npm run check     # 構文と manifest のチェック
npm run package   # Chrome ウェブストア用の dist/linkrelay-<version>.zip を作成
```

`linkrelay/TESTING.md` に、自動テストの対象範囲と、実際のブラウザで行う手動チェックリストがまとめられています。詳しいユーザーガイド（バッジの状態、サイトへのアクセス、ルールの優先順位、既知の制限）は [`linkrelay/README.md`](../../linkrelay/README.md) に、元の製品仕様は [`LinkRelay.md`](../../LinkRelay.md) にあります。

```
linkrelay/            拡張機能本体（このフォルダをパッケージ化せずに読み込む）
├── manifest.json
├── background.js     service worker
├── content.js        転送対象のタブに挿入されるクリックのリスナー
├── popup.*  options.*  welcome.*  ui.css
├── lib/              ルーティング、状態、権限、i18n、locales/
├── _locales/         manifest の文字列（12 言語）
├── tests/            node:test のテストスイートと実ブラウザのスモークテスト
└── tools/            チェックとパッケージ化のスクリプト
store-assets/         Chrome ウェブストア用のスクリーンショットとプロモーション画像
docs/media/           デモとウェルカムの動画、およびそのソース
docs/store/           ストア掲載内容、権限の説明、プライバシーに関する回答
```

## コントリビュート

バグ報告、翻訳、pull request を歓迎します。まず [CONTRIBUTING.md](../../CONTRIBUTING.md) をお読みください。LinkRelay には、あえて守っているルールがいくつかあります。ネットワークリクエストを送らない、解析をしない、リモートコードを使わない、必要のない権限を求めない、の4つです。

## ライセンス

Copyright (C) 2026 Eureky Labs

LinkRelay はフリーソフトウェアです。フリーソフトウェア財団が公開する GNU General Public License バージョン 3（GPL-3.0-only）の条件のもとで、再配布および改変ができます。このソフトウェアが役に立つことを願って配布していますが、商品性や特定目的への適合性についての黙示の保証を含め、いかなる保証もありません。詳しくは [LICENSE](../../LICENSE) をご覧ください。この段落はライセンスの日本語での説明であり、正式な文言は LICENSE ファイルの英語版です。

Eureky Labs の名称とロゴは Eureky Labs の商標であり、GPL の対象外です。詳しくは [TRADEMARKS.md](../../TRADEMARKS.md) をご覧ください。

サードパーティの素材:

- 同梱の [Inter](https://rsms.me/inter/) フォントは SIL Open Font License 1.1 のもとで提供されています（[`linkrelay/fonts/OFL.txt`](../../linkrelay/fonts/OFL.txt)）。
- `linkrelay/lib/icons.js` の UI アイコンは [Lucide](https://lucide.dev) のものです（ISC License）。
- デモ、スクリーンショット、ウェルカム動画は [Stageshow](https://github.com/benjitaylor/skills) キット（MIT License）で作成しました。ソースは [`docs/media/source/`](../../docs/media/source/) にあります。
