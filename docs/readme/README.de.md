<p align="center">
  <img src="../../linkrelay/icons/icon-128.png" width="72" height="72" alt="">
</p>

<h1 align="center">LinkRelay – Links im anderen Fenster öffnen</h1>

<p align="center">
  <sub>von</sub>&nbsp;
  <a href="https://eurekylabs.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../linkrelay/icons/maker/eureky-labs-reverse.svg"><img src="../../linkrelay/icons/maker/eureky-labs-color.svg" height="22" align="absmiddle" alt="Eureky Labs"></picture></a>
</p>

<p align="center">
  Klicke in einem Browserfenster auf einen Link. Er öffnet sich im Fenster deiner Wahl.<br>
  Die Seite, auf die du geklickt hast, bleibt, wo sie ist.
</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/kflaicgnamhmgffflgcaepgmfcibkadj"><img src="https://img.shields.io/chrome-web-store/v/kflaicgnamhmgffflgcaepgmfcibkadj?label=Chrome%20Web%20Store&color=2f6fed" alt="Chrome Web Store"></a>
  <a href="https://microsoftedge.microsoft.com/addons/detail/hpdndacppbgpnhfgedpnjpehmbmjjhli"><img src="https://img.shields.io/badge/dynamic/json?label=Edge%20Add-ons&prefix=v&query=%24.version&color=2f6fed&url=https%3A%2F%2Fmicrosoftedge.microsoft.com%2Faddons%2Fgetproductdetailsbycrxid%2Fhpdndacppbgpnhfgedpnjpehmbmjjhli" alt="Microsoft Edge Add-ons"></a>
  <a href="https://addons.mozilla.org/firefox/addon/linkrelay/"><img src="https://img.shields.io/amo/v/linkrelay?label=Firefox%20Add-ons&color=2f6fed" alt="Firefox Add-ons"></a>
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/license-GPL--3.0--only-blue" alt="Lizenz: GPL-3.0-only"></a>
  <img src="https://img.shields.io/badge/Chrome%20%7C%20Edge-116%2B-2f6fed" alt="Chrome und Edge ab Version 116">
  <img src="https://img.shields.io/badge/Manifest-V3-2f6fed" alt="Manifest V3">
  <img src="https://img.shields.io/badge/languages-12-2f6fed" alt="12 Oberflächensprachen">
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <a href="README.id.md">Bahasa Indonesia</a> ·
  <b>Deutsch</b> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.it.md">Italiano</a> ·
  <a href="README.pt-BR.md">Português (Brasil)</a> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="README.zh-TW.md">繁體中文</a>
</p>

<p align="center"><sub>Dies ist eine Übersetzung der <a href="../../README.md">englischen README</a>. Bei Abweichungen gilt die englische Version.</sub></p>

<p align="center">
  <img src="../../docs/media/lr-demo.gif" width="720" alt="LinkRelay in Aktion: In „Window 1“ ist das LinkRelay-Panel so eingestellt, dass Links an „Window 2“ gesendet werden. Ein Klick auf „How tide tables are made“ in „Window 1“ öffnet die Seite als neuen Tab in „Window 2“, während „Window 1“ unverändert bleibt.">
</p>

Behalte Suchergebnisse, eine Leseliste oder eine Dokumentation in einem Fenster und lies jeden Link in einem anderen: auf einem zweiten Monitor, neben deinen Notizen oder in dem Fenster, in dem du ohnehin arbeitest. LinkRelay ist eine Erweiterung für Chrome und Microsoft Edge. Sie läuft komplett in deinem Browser: kein Konto, keine Analyse und keine eigenen Netzwerkanfragen.

## Installation

**Chrome Web Store:** [LinkRelay zu Chrome hinzufügen](https://chromewebstore.google.com/detail/kflaicgnamhmgffflgcaepgmfcibkadj).

Ist in Chrome der erweiterte Schutz (Enhanced protection) aktiv, erscheint beim Installieren eventuell „This extension is not trusted by Enhanced Safe Browsing“. Diesen Hinweis zeigt Chrome bei Erweiterungen neuer Entwickler, bis sie einige Monate lang die Richtlinien des Stores eingehalten haben ([Chrome-Hilfe](https://support.google.com/chrome/answer/2664769?hl=de)). Wähle **Continue to install**, um LinkRelay hinzuzufügen.

**Microsoft Edge-Add-ons:** [LinkRelay zu Edge hinzufügen](https://microsoftedge.microsoft.com/addons/detail/hpdndacppbgpnhfgedpnjpehmbmjjhli).

**Firefox-Add-ons:** [LinkRelay zu Firefox hinzufügen](https://addons.mozilla.org/firefox/addon/linkrelay/).

**Aus dem Quellcode** (Chrome oder Edge ab Version 116):

1. Lade dieses Repository herunter (Code → Download ZIP) und entpacke es, oder klone es mit `git clone`.
2. Öffne `chrome://extensions` (oder `edge://extensions`) und aktiviere den **Entwicklermodus**.
3. Klicke auf **Entpackte Erweiterung laden** und wähle den Ordner `linkrelay` aus (den mit der `manifest.json`).
4. Hefte LinkRelay über das Puzzleteil-Menü in der Symbolleiste an.

## So benutzt du es

1. Öffne zwei Browserfenster.
2. Öffne im Fenster, in dem du liest, eine Website und klicke auf das LinkRelay-Symbol (oder drücke <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>L</kbd>).
3. Wähle das Fenster, in dem sich Links öffnen sollen, und klicke auf **Weiterleiten starten**.
4. Klicke auf einen Link. Er öffnet sich im anderen Fenster, und das Symbol zeigt **ON**, solange Links aus diesem Tab weitergeleitet werden.

<p align="center">
  <img src="../../store-assets/store-2-setup.png" width="640" alt="Das LinkRelay-Panel: „Off for this tab“, der Schalter „This tab“ / „Whole window“, „Window 2“ als Ziel ausgewählt und die Schaltfläche „Start sending links“.">
</p>

## Funktionen

- **Ein Tab oder ein ganzes Fenster.** Leite Links nur aus diesem Tab weiter oder aus allen Tabs des Fensters, auch aus Tabs, die du später auf erlaubten Websites öffnest.
- **Neuer Tab oder ein wiederverwendeter Tab.** Öffne jeden Link in einem neuen Tab, oder verwende im anderen Fenster immer denselben Tab. Andere Tabs bleiben unberührt.
- **Bleib, wo du bist.** Lege fest, ob zum neuen Tab gewechselt und ob das Fenster in den Vordergrund geholt wird.
- **Benannte Fenster:** Aus „Fenster 2“ kann „Recherche“ werden.
- **Alle pausieren** mit einem Klick, wenn sich Links eine Weile normal öffnen sollen.
- **Website-Listen.** Erlaube oder blockiere bestimmte Websites, oder leite Links nur von Websites weiter, die du aufgelistet hast.
- **Normale Klicks bleiben normal.** Strg-Klick, Cmd-Klick, Mittelklick, Rechtsklick und Download-Links funktionieren wie gewohnt.
- **Manche Links immer im anderen Fenster öffnen.** Trage Websites wie `google.com/maps` ein, und Links dorthin öffnen sich von jeder Seite aus im anderen Fenster, ohne dass du eine Weiterleitung startest. Oder trage Websites ein, auf denen jeder Link dorthin gehen soll.
- **Alt+Shift+Klick** (⌥⇧-Klick auf dem Mac) öffnet einen einzelnen Link im anderen Fenster.
- **Optionales Kontextmenü:** „Link im Weiterleitungsfenster öffnen“.
- **12 Sprachen:** English, Bahasa Indonesia, Deutsch, Español, Français, Italiano, Português (Brasil), Русский, 日本語, 한국어, 简体中文, 繁體中文. Die Oberfläche folgt der Sprache deines Browsers, oder du wählst in den Einstellungen eine aus.
- **Heller und dunkler Modus** und sechs Farben für das Symbol in der Symbolleiste.

## Datenschutz und Berechtigungen

LinkRelay speichert weder die Links, auf die du klickst, noch deinen Browserverlauf und sendet nichts irgendwohin. Weiterleitungen liegen im Arbeitsspeicher der Sitzung und enden, wenn du den Browser schließt. Alle Details stehen in [PRIVACY.md](../../linkrelay/PRIVACY.md) und [SECURITY.md](../../linkrelay/SECURITY.md).

| Berechtigung | Wozu |
|---|---|
| `activeTab` | Ein Klick auf das Symbol gibt vorübergehend Zugriff auf genau diesen Tab, damit seine Link-Klicks weitergeleitet werden können. |
| `scripting` | Fügt dem eingerichteten Tab den Klick-Listener hinzu. Gelesen wird nur die Adresse eines Links, auf den du klickst. |
| `storage` | Hält Weiterleitungen im Arbeitsspeicher der Sitzung und speichert deine Einstellungen auf diesem Gerät. |
| `contextMenus` *(optional)* | Nur, wenn du das Kontextmenü in den Einstellungen aktivierst. |
| Websitezugriff *(optional)* | Nicht im Installationsdialog. Die Willkommensseite, die nach der Installation geöffnet wird, erklärt, wozu LinkRelay den Zugriff braucht und was es damit nicht tut, und fragt dann nach allen Websites; du kannst **Jetzt nicht** wählen. Du kannst auch eine einzelne Website mit **… immer erlauben** freigeben oder in den Einstellungen alle Websites, damit jeder Tab eines Fensters Links weiterleiten kann. Du kannst den Zugriff jederzeit entfernen. |

## Sprachen

Die Oberfläche gibt es in 12 Sprachen. Die Übersetzungen außer Englisch, Chinesisch und Japanisch sind neu und wurden noch nicht von Muttersprachlern geprüft. Korrekturen sind deshalb sehr willkommen: Eröffne ein Issue oder einen Pull Request für `linkrelay/lib/locales/<language>.js`. In [CONTRIBUTING.md](../../CONTRIBUTING.md) steht, wie man eine neue Sprache hinzufügt.

## Entwicklung

Es gibt keinen Build-Schritt und keine Laufzeitabhängigkeiten: Der Ordner `linkrelay` ist die Erweiterung. Node.js 22 oder neuer wird nur für die Tests und Werkzeuge benötigt.

```sh
cd linkrelay
npm test          # Unit- und Integrationstests (node:test, eine Fake-chrome.*-API)
npm run check     # Syntax- und Manifest-Prüfungen
npm run package   # dist/linkrelay-<version>.zip für den Chrome Web Store
```

`linkrelay/TESTING.md` listet auf, was die automatisierten Tests abdecken, und enthält die manuelle Checkliste für einen echten Browser. Die ausführliche Anleitung (Badge-Zustände, Websitezugriff, Rangfolge der Regeln, bekannte Einschränkungen) steht in [`linkrelay/README.md`](../../linkrelay/README.md), die ursprüngliche Produktspezifikation in [`LinkRelay.md`](../../LinkRelay.md).

```
linkrelay/            die Erweiterung (diesen Ordner entpackt laden)
├── manifest.json
├── background.js     Service Worker
├── content.js        Klick-Listener, der in weitergeleitete Tabs eingefügt wird
├── popup.*  options.*  welcome.*  ui.css
├── lib/              Weiterleitung, Zustand, Berechtigungen, i18n und locales/
├── _locales/         Manifest-Texte in 12 Sprachen
├── tests/            node:test-Suites und ein Smoke-Test im echten Browser
└── tools/            Skripte zum Prüfen und Paketieren
store-assets/         Screenshots und Promo-Kachel für den Chrome Web Store
docs/media/           Demo- und Willkommensvideos samt Quellen
docs/store/           Store-Eintrag, Begründungen der Berechtigungen, Datenschutzangaben
```

## Mitwirken

Fehlerberichte, Übersetzungen und Pull Requests sind willkommen. Bitte lies zuerst [CONTRIBUTING.md](../../CONTRIBUTING.md). LinkRelay hält absichtlich ein paar Regeln ein: keine Netzwerkanfragen, keine Analyse, kein nachgeladener Code und keine Berechtigung, die nicht nötig ist.

## Lizenz

Copyright (C) 2026 Eureky Labs

LinkRelay ist freie Software: Du kannst sie unter den Bedingungen der GNU General Public License, Version 3, wie von der Free Software Foundation veröffentlicht (GPL-3.0-only), weitergeben und/oder verändern. Sie wird in der Hoffnung verbreitet, dass sie nützlich ist, aber OHNE JEDE GEWÄHRLEISTUNG, sogar ohne die implizite Gewährleistung der MARKTGÄNGIGKEIT oder der EIGNUNG FÜR EINEN BESTIMMTEN ZWECK. Siehe [LICENSE](../../LICENSE). Maßgeblich ist der englische Lizenztext in LICENSE.

Der Name und das Logo von Eureky Labs sind Marken von Eureky Labs und fallen nicht unter die GPL; siehe [TRADEMARKS.md](../../TRADEMARKS.md).

Material von Dritten:

- Die mitgelieferte Schrift [Inter](https://rsms.me/inter/) steht unter der SIL Open Font License 1.1 ([`linkrelay/fonts/OFL.txt`](../../linkrelay/fonts/OFL.txt)).
- Die UI-Symbole in `linkrelay/lib/icons.js` stammen von [Lucide](https://lucide.dev) (ISC-Lizenz).
- Demo, Screenshots und Willkommensvideo wurden mit dem [Stageshow](https://github.com/benjitaylor/skills)-Kit (MIT-Lizenz) erstellt. Ihre Quellen liegen in [`docs/media/source/`](../../docs/media/source/).
