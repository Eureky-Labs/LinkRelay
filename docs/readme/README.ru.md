<p align="center">
  <img src="../../linkrelay/icons/icon-128.png" width="72" height="72" alt="">
</p>

<h1 align="center">LinkRelay – Открывайте ссылки в другом окне</h1>

<p align="center">
  <sub>от</sub>&nbsp;
  <a href="https://eurekylabs.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../linkrelay/icons/maker/eureky-labs-reverse.svg"><img src="../../linkrelay/icons/maker/eureky-labs-color.svg" height="22" align="absmiddle" alt="Eureky Labs"></picture></a>
</p>

<p align="center">
  Нажмите на ссылку в одном окне браузера. Она откроется в том окне, которое вы выбрали.<br>
  Страница, на которой вы нажали, останется на месте.
</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/kflaicgnamhmgffflgcaepgmfcibkadj"><img src="https://img.shields.io/chrome-web-store/v/kflaicgnamhmgffflgcaepgmfcibkadj?label=Chrome%20Web%20Store&color=2f6fed" alt="Chrome Web Store"></a>
  <a href="https://microsoftedge.microsoft.com/addons/detail/hpdndacppbgpnhfgedpnjpehmbmjjhli"><img src="https://img.shields.io/badge/dynamic/json?label=Edge%20Add-ons&prefix=v&query=%24.version&color=2f6fed&url=https%3A%2F%2Fmicrosoftedge.microsoft.com%2Faddons%2Fgetproductdetailsbycrxid%2Fhpdndacppbgpnhfgedpnjpehmbmjjhli" alt="Microsoft Edge Add-ons"></a>
  <a href="https://addons.mozilla.org/firefox/addon/linkrelay/"><img src="https://img.shields.io/amo/v/linkrelay?label=Firefox%20Add-ons&color=2f6fed" alt="Firefox Add-ons"></a>
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/license-GPL--3.0--only-blue" alt="Лицензия: GPL-3.0-only"></a>
  <img src="https://img.shields.io/badge/Chrome%20%7C%20Edge-116%2B-2f6fed" alt="Chrome и Edge версии 116 и новее">
  <img src="https://img.shields.io/badge/Manifest-V3-2f6fed" alt="Manifest V3">
  <img src="https://img.shields.io/badge/languages-12-2f6fed" alt="12 языков интерфейса">
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <a href="README.id.md">Bahasa Indonesia</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.it.md">Italiano</a> ·
  <a href="README.pt-BR.md">Português (Brasil)</a> ·
  <b>Русский</b> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="README.zh-TW.md">繁體中文</a>
</p>

<p align="center"><sub>Это перевод <a href="../../README.md">английского README</a>. Если тексты расходятся, актуальна английская версия.</sub></p>

<p align="center">
  <img src="../../docs/media/lr-demo.gif" width="720" alt="LinkRelay в работе: в «Window 1» панель LinkRelay настроена на отправку ссылок в «Window 2»; при нажатии на «How tide tables are made» в «Window 1» страница открывается новой вкладкой в «Window 2», а «Window 1» остаётся как была.">
</p>

Держите результаты поиска, список для чтения или документацию в одном окне, а каждую ссылку читайте в другом: на втором мониторе, рядом с заметками или в том окне, где вы уже работаете. LinkRelay — расширение для Chrome и Microsoft Edge. Оно целиком работает в вашем браузере: без аккаунта, без аналитики и без собственных сетевых запросов.

## Установка

**Интернет-магазин Chrome:** [Добавить LinkRelay в Chrome](https://chromewebstore.google.com/detail/kflaicgnamhmgffflgcaepgmfcibkadj).

Если в Chrome включена улучшенная защита (Enhanced protection), при установке может появиться «This extension is not trusted by Enhanced Safe Browsing». Chrome показывает это предупреждение для расширений новых разработчиков, пока те несколько месяцев не будут соблюдать правила магазина ([Справка Chrome](https://support.google.com/chrome/answer/2664769?hl=ru)). Нажмите **Continue to install**, чтобы добавить LinkRelay.

**Надстройки Microsoft Edge:** [Установить LinkRelay в Edge](https://microsoftedge.microsoft.com/addons/detail/hpdndacppbgpnhfgedpnjpehmbmjjhli).

**Дополнения Firefox:** [Добавить LinkRelay в Firefox](https://addons.mozilla.org/firefox/addon/linkrelay/).

**Из исходников** (Chrome или Edge 116+):

1. Скачайте этот репозиторий (Code → Download ZIP) и распакуйте архив или выполните `git clone`.
2. Откройте `chrome://extensions` (или `edge://extensions`) и включите **Режим разработчика**.
3. Нажмите **Загрузить распакованное расширение** и выберите папку `linkrelay` (ту, где лежит `manifest.json`).
4. Закрепите LinkRelay на панели инструментов через меню со значком в виде кусочка пазла.

## Как пользоваться

1. Откройте два окна браузера.
2. В окне, где вы читаете, откройте сайт и нажмите на значок LinkRelay (или нажмите <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>L</kbd>).
3. Выберите окно, в котором должны открываться ссылки, и нажмите **Начать отправку ссылок**.
4. Нажмите на ссылку. Она откроется в другом окне, а на значке появится **ON**, пока ссылки с этой вкладки отправляются.

<p align="center">
  <img src="../../store-assets/store-2-setup.png" width="640" alt="Панель LinkRelay: «Off for this tab», переключатель This tab / Whole window, в качестве места назначения выбрано «Window 2» и кнопка «Start sending links».">
</p>

## Возможности

- **Одна вкладка или всё окно.** Отправляйте ссылки только с этой вкладки или со всех вкладок окна, включая те, что вы откроете позже на разрешённых сайтах.
- **Новая вкладка или одна и та же.** Открывайте каждую ссылку в новой вкладке или постоянно используйте одну вкладку в другом окне. Остальные вкладки никогда не затрагиваются.
- **Остаётесь на месте.** Выберите, переключаться ли на новую вкладку и выводить ли это окно на передний план.
- **Названия окон:** «Окно 2» можно переименовать, например, в «Исследование».
- **Пауза для всех** одним нажатием, когда ссылки на какое-то время должны открываться как обычно.
- **Списки сайтов.** Разрешайте или блокируйте отдельные сайты или отправляйте ссылки только с сайтов из вашего списка.
- **Обычные клики остаются обычными.** Ctrl-клик, Cmd-клик, клик средней кнопкой, правый клик и ссылки для скачивания работают как раньше.
- **Всегда открывать некоторые ссылки в другом окне.** Добавьте в список сайты вроде `google.com/maps`, и ссылки на них будут открываться в другом окне с любой страницы, без запуска маршрута. Или добавьте сайты, на которых в другое окно должна уходить каждая ссылка.
- **Alt+Shift+клик** (⌥⇧-клик на Mac) открывает одну ссылку в другом окне.
- **Необязательный пункт контекстного меню:** «Открыть ссылку в окне маршрута».
- **12 языков:** English, Bahasa Indonesia, Deutsch, Español, Français, Italiano, Português (Brasil), Русский, 日本語, 한국어, 简体中文, 繁體中文. Интерфейс следует языку браузера, а язык можно выбрать в разделе «Настройки».
- **Светлая и тёмная темы** и шесть цветов значка на панели инструментов.

## Конфиденциальность и разрешения

LinkRelay не сохраняет ссылки, на которые вы нажимаете, и историю просмотров и никуда ничего не отправляет. Маршруты хранятся в памяти сеанса и исчезают, когда вы закрываете браузер. Подробности в [PRIVACY.md](../../linkrelay/PRIVACY.md) и [SECURITY.md](../../linkrelay/SECURITY.md).

| Разрешение | Зачем |
|---|---|
| `activeTab` | Нажатие на значок даёт временный доступ к этой вкладке, чтобы можно было отправлять ссылки, на которые на ней нажимают. |
| `scripting` | Добавляет обработчик кликов на вкладку, которую вы настроили. Он читает только адрес ссылки, на которую вы нажали. |
| `storage` | Хранит маршруты в памяти сеанса и сохраняет ваши настройки на этом устройстве. |
| `contextMenus` *(необязательно)* | Только если вы включите контекстное меню в разделе «Настройки». |
| Доступ к сайтам *(необязательно)* | В окне установки не запрашивается. Страница приветствия, которая открывается после установки, объясняет, зачем LinkRelay этот доступ и чего он с ним делать не будет, а затем запрашивает все сайты; можно выбрать **Не сейчас**. Также можно разрешить один сайт кнопкой **Всегда разрешать** или все сайты в разделе «Настройки», чтобы ссылки можно было отправлять со всех вкладок окна. Доступ можно убрать в любой момент. |

## Языки

Интерфейс доступен на 12 языках. Переводы, кроме английского, китайского и японского, новые, и носители языка их ещё не проверяли, поэтому исправления очень приветствуются: создайте issue или pull request для `linkrelay/lib/locales/<язык>.js`. В [CONTRIBUTING.md](../../CONTRIBUTING.md) описано, как добавить новый язык.

## Разработка

Сборки нет, зависимостей во время работы нет: расширение — это папка `linkrelay`. Node.js 22 или новее нужен только для тестов и инструментов.

```sh
cd linkrelay
npm test          # модульные и интеграционные тесты (node:test, поддельный chrome.* API)
npm run check     # проверки синтаксиса и манифеста
npm run package   # dist/linkrelay-<version>.zip для Chrome Web Store
```

В `linkrelay/TESTING.md` перечислено, что покрывают автоматические тесты, и приведён ручной чек-лист для настоящего браузера. Подробное руководство пользователя (состояния значка, доступ к сайтам, приоритет правил, известные ограничения) находится в [`linkrelay/README.md`](../../linkrelay/README.md), а исходная спецификация продукта в [`LinkRelay.md`](../../LinkRelay.md).

```
linkrelay/            расширение (загрузите эту папку как распакованное)
├── manifest.json
├── background.js     service worker
├── content.js        обработчик кликов, внедряемый во вкладки с маршрутом
├── popup.*  options.*  welcome.*  ui.css
├── lib/              маршрутизация, состояние, разрешения, i18n и locales/
├── _locales/         строки манифеста на 12 языках
├── tests/            наборы node:test и смоук-тест в настоящем браузере
└── tools/            скрипты проверки и упаковки
store-assets/         скриншоты и промоплитка для Chrome Web Store
docs/media/           демо- и приветственные видео и их исходники
docs/store/           описание в магазине, обоснования разрешений, ответы о конфиденциальности
```

## Участие в проекте

Отчёты об ошибках, переводы и pull request'ы приветствуются. Сначала прочитайте [CONTRIBUTING.md](../../CONTRIBUTING.md). В LinkRelay есть несколько правил, которые соблюдаются намеренно: никаких сетевых запросов, никакой аналитики, никакого удалённого кода и никаких лишних разрешений.

## Лицензия

Copyright (C) 2026 Eureky Labs

LinkRelay — свободное программное обеспечение: вы можете распространять и изменять его на условиях GNU General Public License версии 3, опубликованной Free Software Foundation (GPL-3.0-only). Оно распространяется в надежде, что будет полезным, но БЕЗ КАКИХ-ЛИБО ГАРАНТИЙ, в том числе подразумеваемых гарантий ТОВАРНОГО СОСТОЯНИЯ и ПРИГОДНОСТИ ДЛЯ КОНКРЕТНОЙ ЦЕЛИ. См. [LICENSE](../../LICENSE). Официальным считается английский текст лицензии в файле LICENSE.

Название и логотип Eureky Labs являются товарными знаками Eureky Labs и не подпадают под действие GPL; см. [TRADEMARKS.md](../../TRADEMARKS.md).

Материалы третьих сторон:

- Встроенный шрифт [Inter](https://rsms.me/inter/) распространяется по лицензии SIL Open Font License 1.1 ([`linkrelay/fonts/OFL.txt`](../../linkrelay/fonts/OFL.txt)).
- Значки интерфейса в `linkrelay/lib/icons.js` взяты из [Lucide](https://lucide.dev) (лицензия ISC).
- Демо, скриншоты и приветственное видео сделаны с помощью набора [Stageshow](https://github.com/benjitaylor/skills) (лицензия MIT); их исходники лежат в [`docs/media/source/`](../../docs/media/source/).
