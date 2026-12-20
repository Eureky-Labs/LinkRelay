<p align="center">
  <img src="../../linkrelay/icons/icon-128.png" width="72" height="72" alt="">
</p>

<h1 align="center">LinkRelay – Abre enlaces en otra ventana</h1>

<p align="center">
  <sub>por</sub>&nbsp;
  <a href="https://eurekylabs.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../linkrelay/icons/maker/eureky-labs-reverse.svg"><img src="../../linkrelay/icons/maker/eureky-labs-color.svg" height="22" align="absmiddle" alt="Eureky Labs"></picture></a>
</p>

<p align="center">
  Haz clic en un enlace en una ventana del navegador. Se abre en la ventana que elijas.<br>
  La página en la que hiciste clic se queda donde está.
</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/kflaicgnamhmgffflgcaepgmfcibkadj"><img src="https://img.shields.io/chrome-web-store/v/kflaicgnamhmgffflgcaepgmfcibkadj?label=Chrome%20Web%20Store&color=2f6fed" alt="Chrome Web Store"></a>
  <a href="https://microsoftedge.microsoft.com/addons/detail/hpdndacppbgpnhfgedpnjpehmbmjjhli"><img src="https://img.shields.io/badge/dynamic/json?label=Edge%20Add-ons&prefix=v&query=%24.version&color=2f6fed&url=https%3A%2F%2Fmicrosoftedge.microsoft.com%2Faddons%2Fgetproductdetailsbycrxid%2Fhpdndacppbgpnhfgedpnjpehmbmjjhli" alt="Microsoft Edge Add-ons"></a>
  <a href="https://addons.mozilla.org/firefox/addon/linkrelay/"><img src="https://img.shields.io/amo/v/linkrelay?label=Firefox%20Add-ons&color=2f6fed" alt="Firefox Add-ons"></a>
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/license-GPL--3.0--only-blue" alt="Licencia: GPL-3.0-only"></a>
  <img src="https://img.shields.io/badge/Chrome%20%7C%20Edge-116%2B-2f6fed" alt="Chrome y Edge 116 o posterior">
  <img src="https://img.shields.io/badge/Manifest-V3-2f6fed" alt="Manifest V3">
  <img src="https://img.shields.io/badge/languages-12-2f6fed" alt="12 idiomas de interfaz">
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <a href="README.id.md">Bahasa Indonesia</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <b>Español</b> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.it.md">Italiano</a> ·
  <a href="README.pt-BR.md">Português (Brasil)</a> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="README.zh-TW.md">繁體中文</a>
</p>

<p align="center"><sub>Esta es una traducción del <a href="../../README.md">README en inglés</a>. Si hay diferencias, la versión en inglés es la vigente.</sub></p>

<p align="center">
  <img src="../../docs/media/lr-demo.gif" width="720" alt="LinkRelay en acción: en “Window 1” el panel de LinkRelay está configurado para enviar los enlaces a “Window 2”; al hacer clic en “How tide tables are made” en “Window 1”, la página se abre como una pestaña nueva en “Window 2” y “Window 1” no cambia.">
</p>

Deja los resultados de búsqueda, una lista de lectura o la documentación en una ventana y lee cada enlace en otra: en un segundo monitor, junto a tus notas o en la ventana en la que ya estás trabajando. LinkRelay es una extensión para Chrome y Microsoft Edge. Funciona por completo en tu navegador: sin cuenta, sin análisis y sin solicitudes de red propias.

## Instalación

**Chrome Web Store:** [Añadir LinkRelay a Chrome](https://chromewebstore.google.com/detail/kflaicgnamhmgffflgcaepgmfcibkadj).

Si tienes activada la protección mejorada (Enhanced protection) de Chrome, al instalar puede aparecer “This extension is not trusted by Enhanced Safe Browsing”. Chrome lo muestra con las extensiones de desarrolladores nuevos hasta que llevan unos meses cumpliendo las políticas de la tienda ([Ayuda de Chrome](https://support.google.com/chrome/answer/2664769?hl=es)). Elige **Continue to install** para añadir LinkRelay.

**Complementos de Microsoft Edge:** [Obtener LinkRelay para Edge](https://microsoftedge.microsoft.com/addons/detail/hpdndacppbgpnhfgedpnjpehmbmjjhli).

**Complementos de Firefox:** [Añadir LinkRelay a Firefox](https://addons.mozilla.org/firefox/addon/linkrelay/).

**Desde el código fuente** (Chrome o Edge 116 o posterior):

1. Descarga este repositorio (Code → Download ZIP) y descomprímelo, o clónalo con `git clone`.
2. Abre `chrome://extensions` (o `edge://extensions`) y activa el **Modo de desarrollador**.
3. Haz clic en **Cargar descomprimida** y selecciona la carpeta `linkrelay` (la que contiene `manifest.json`).
4. Fija LinkRelay desde el menú de la pieza de rompecabezas en la barra de herramientas.

## Cómo se usa

1. Abre dos ventanas del navegador.
2. En la ventana en la que lees, abre un sitio web y haz clic en el icono de LinkRelay (o pulsa <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>L</kbd>).
3. Elige la ventana en la que deben abrirse los enlaces y pulsa **Empezar a enviar enlaces**.
4. Haz clic en un enlace. Se abre en la otra ventana, y el icono muestra **ON** mientras se envían los enlaces de esta pestaña.

<p align="center">
  <img src="../../store-assets/store-2-setup.png" width="640" alt="El panel de LinkRelay: “Off for this tab”, el selector “This tab” / “Whole window”, “Window 2” elegida como destino y el botón “Start sending links”.">
</p>

## Características

- **Una pestaña o una ventana entera.** Envía los enlaces solo de esta pestaña o de todas las pestañas de la ventana, incluidas las que abras más tarde en sitios que hayas permitido.
- **Pestaña nueva o una sola pestaña reutilizada.** Abre cada enlace en una pestaña nueva o sigue reutilizando una misma pestaña de la otra ventana. Las demás pestañas no se tocan nunca.
- **Quédate donde estás.** Elige si se cambia a la pestaña nueva y si esa ventana pasa al primer plano.
- **Ventanas con nombre:** “Ventana 2” puede pasar a llamarse “Investigación”.
- **Pausar todo** con un clic cuando quieras que los enlaces se abran con normalidad durante un rato.
- **Listas de sitios.** Permite o bloquea sitios concretos, o envía enlaces solo desde los sitios que hayas incluido en la lista.
- **Los clics normales siguen siendo normales.** Ctrl+clic, Cmd+clic, clic con la rueda, clic derecho y los enlaces de descarga funcionan como siempre.
- **Abre siempre algunos enlaces en la otra ventana.** Incluye en una lista sitios como `google.com/maps` y los enlaces a ellos se abrirán en la otra ventana desde cualquier página, sin iniciar una ruta. O incluye sitios en los que todos los enlaces deban ir allí.
- **Alt+Shift+clic** (⌥⇧+clic en Mac) abre un solo enlace en la otra ventana.
- **Menú de clic derecho opcional:** “Abrir enlace en la ventana de la ruta”.
- **12 idiomas:** English, Bahasa Indonesia, Deutsch, Español, Français, Italiano, Português (Brasil), Русский, 日本語, 한국어, 简体中文, 繁體中文. La interfaz sigue el idioma de tu navegador, o puedes elegir uno en Ajustes.
- **Modo claro y oscuro**, y seis colores para el icono de la barra de herramientas.

## Privacidad y permisos

LinkRelay nunca guarda los enlaces en los que haces clic ni tu historial de navegación, y no envía nada a ningún sitio. Las rutas viven en la memoria de la sesión y terminan al cerrar el navegador. Los detalles completos están en [PRIVACY.md](../../linkrelay/PRIVACY.md) y [SECURITY.md](../../linkrelay/SECURITY.md).

| Permiso | Para qué |
|---|---|
| `activeTab` | Al hacer clic en el icono se concede acceso temporal a esa pestaña, para poder enviar los clics en sus enlaces. |
| `scripting` | Añade el detector de clics a la pestaña que has configurado. Solo lee la dirección del enlace en el que haces clic. |
| `storage` | Guarda las rutas en la memoria de la sesión y tus ajustes en este dispositivo. |
| `contextMenus` *(opcional)* | Solo si activas el menú de clic derecho en Ajustes. |
| Acceso a sitios *(opcional)* | No aparece en el aviso de instalación. La página de bienvenida que se abre tras instalar explica por qué LinkRelay lo necesita y qué no hará con él, y luego pide todos los sitios web; puedes elegir **Ahora no**. También puedes permitir un solo sitio con **Permitir … siempre**, o todos los sitios web en Ajustes, para que todas las pestañas de una ventana puedan enviar enlaces. Puedes quitarlo en cualquier momento. |

## Idiomas

La interfaz está disponible en 12 idiomas. Las traducciones que no son inglés, chino ni japonés son nuevas y todavía no las han revisado hablantes nativos, así que las correcciones son muy bienvenidas: abre una incidencia (issue) o un pull request sobre `linkrelay/lib/locales/<language>.js`. [CONTRIBUTING.md](../../CONTRIBUTING.md) explica cómo añadir un idioma nuevo.

## Desarrollo

No hay paso de compilación ni dependencias en tiempo de ejecución: la carpeta `linkrelay` es la extensión. Node.js 22 o posterior solo hace falta para las pruebas y las herramientas.

```sh
cd linkrelay
npm test          # pruebas unitarias y de integración (node:test, una API chrome.* simulada)
npm run check     # comprobaciones de sintaxis y del manifiesto
npm run package   # dist/linkrelay-<version>.zip para Chrome Web Store
```

`linkrelay/TESTING.md` indica qué cubren las pruebas automáticas y contiene la lista de comprobación manual para un navegador real. La guía de usuario detallada (estados de la insignia, acceso a sitios, precedencia de las reglas, limitaciones conocidas) está en [`linkrelay/README.md`](../../linkrelay/README.md), y la especificación original del producto, en [`LinkRelay.md`](../../LinkRelay.md).

```
linkrelay/            la extensión (carga esta carpeta descomprimida)
├── manifest.json
├── background.js     service worker
├── content.js        detector de clics que se inyecta en las pestañas con ruta
├── popup.*  options.*  welcome.*  ui.css
├── lib/              enrutado, estado, permisos, i18n y locales/
├── _locales/         textos del manifiesto en 12 idiomas
├── tests/            suites de node:test y una prueba de humo en un navegador real
└── tools/            scripts de comprobación y empaquetado
store-assets/         capturas y cartel promocional para Chrome Web Store
docs/media/           vídeos de demostración y de bienvenida, y sus fuentes
docs/store/           ficha de la tienda, justificación de permisos, respuestas sobre privacidad
```

## Contribuir

Los informes de errores, las traducciones y los pull requests son bienvenidos. Lee primero [CONTRIBUTING.md](../../CONTRIBUTING.md). LinkRelay mantiene a propósito unas pocas reglas: sin solicitudes de red, sin análisis, sin código remoto y sin ningún permiso que no necesite.

## Licencia

Copyright (C) 2026 Eureky Labs

LinkRelay es software libre: puedes redistribuirlo y/o modificarlo bajo los términos de la Licencia Pública General de GNU, versión 3, publicada por la Free Software Foundation (GPL-3.0-only). Se distribuye con la esperanza de que sea útil, pero SIN NINGUNA GARANTÍA, ni siquiera la garantía implícita de COMERCIABILIDAD o IDONEIDAD PARA UN PROPÓSITO PARTICULAR. Consulta [LICENSE](../../LICENSE). El texto oficial de la licencia es el texto en inglés de LICENSE.

El nombre y el logotipo de Eureky Labs son marcas de Eureky Labs y no están cubiertos por la GPL; consulta [TRADEMARKS.md](../../TRADEMARKS.md).

Material de terceros:

- La fuente [Inter](https://rsms.me/inter/) incluida está bajo la SIL Open Font License 1.1 ([`linkrelay/fonts/OFL.txt`](../../linkrelay/fonts/OFL.txt)).
- Los iconos de la interfaz de `linkrelay/lib/icons.js` proceden de [Lucide](https://lucide.dev) (licencia ISC).
- La demo, las capturas y el vídeo de bienvenida se hicieron con el kit [Stageshow](https://github.com/benjitaylor/skills) (licencia MIT); sus fuentes están en [`docs/media/source/`](../../docs/media/source/).
