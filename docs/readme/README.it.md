<p align="center">
  <img src="../../linkrelay/icons/icon-128.png" width="72" height="72" alt="">
</p>

<h1 align="center">LinkRelay – Apri i link in un’altra finestra</h1>

<p align="center">
  <sub>di</sub>&nbsp;
  <a href="https://eurekylabs.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../linkrelay/icons/maker/eureky-labs-reverse.svg"><img src="../../linkrelay/icons/maker/eureky-labs-color.svg" height="22" align="absmiddle" alt="Eureky Labs"></picture></a>
</p>

<p align="center">
  Fai clic su un link in una finestra del browser. Si apre nella finestra che scegli.<br>
  La pagina su cui hai fatto clic resta dov’è.
</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/kflaicgnamhmgffflgcaepgmfcibkadj"><img src="https://img.shields.io/chrome-web-store/v/kflaicgnamhmgffflgcaepgmfcibkadj?label=Chrome%20Web%20Store&color=2f6fed" alt="Chrome Web Store"></a>
  <a href="https://microsoftedge.microsoft.com/addons/detail/hpdndacppbgpnhfgedpnjpehmbmjjhli"><img src="https://img.shields.io/badge/dynamic/json?label=Edge%20Add-ons&prefix=v&query=%24.version&color=2f6fed&url=https%3A%2F%2Fmicrosoftedge.microsoft.com%2Faddons%2Fgetproductdetailsbycrxid%2Fhpdndacppbgpnhfgedpnjpehmbmjjhli" alt="Microsoft Edge Add-ons"></a>
  <a href="https://addons.mozilla.org/firefox/addon/linkrelay/"><img src="https://img.shields.io/amo/v/linkrelay?label=Firefox%20Add-ons&color=2f6fed" alt="Firefox Add-ons"></a>
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/license-GPL--3.0--only-blue" alt="Licenza: GPL-3.0-only"></a>
  <img src="https://img.shields.io/badge/Chrome%20%7C%20Edge-116%2B-2f6fed" alt="Chrome ed Edge 116 o successivi">
  <img src="https://img.shields.io/badge/Manifest-V3-2f6fed" alt="Manifest V3">
  <img src="https://img.shields.io/badge/languages-12-2f6fed" alt="12 lingue dell’interfaccia">
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <a href="README.id.md">Bahasa Indonesia</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.fr.md">Français</a> ·
  <b>Italiano</b> ·
  <a href="README.pt-BR.md">Português (Brasil)</a> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="README.zh-TW.md">繁體中文</a>
</p>

<p align="center"><sub>Questa è una traduzione del <a href="../../README.md">README in inglese</a>. In caso di differenze, fa fede la versione inglese.</sub></p>

<p align="center">
  <img src="../../docs/media/lr-demo.gif" width="720" alt="LinkRelay in azione: in “Window 1” il pannello di LinkRelay è impostato per inviare i link a “Window 2”; facendo clic su “How tide tables are made” in “Window 1”, la pagina si apre come nuova scheda in “Window 2” mentre “Window 1” resta com’è.">
</p>

Tieni i risultati di ricerca, una lista di lettura o la documentazione in una finestra e leggi ogni link in un’altra: su un secondo monitor, accanto ai tuoi appunti o nella finestra in cui stai già lavorando. LinkRelay è un’estensione per Chrome e Microsoft Edge. Funziona interamente nel tuo browser: nessun account, nessuna analisi e nessuna richiesta di rete propria.

## Installazione

**Chrome Web Store:** [Aggiungi LinkRelay a Chrome](https://chromewebstore.google.com/detail/kflaicgnamhmgffflgcaepgmfcibkadj).

Se in Chrome è attiva la protezione avanzata (Enhanced protection), durante l’installazione può comparire “This extension is not trusted by Enhanced Safe Browsing”. Chrome lo mostra per le estensioni di sviluppatori nuovi finché non hanno rispettato le norme dello store per qualche mese ([Guida di Chrome](https://support.google.com/chrome/answer/2664769?hl=it)). Scegli **Continue to install** per aggiungere LinkRelay.

**Componenti aggiuntivi di Microsoft Edge:** [Ottieni LinkRelay per Edge](https://microsoftedge.microsoft.com/addons/detail/hpdndacppbgpnhfgedpnjpehmbmjjhli).

**Componenti aggiuntivi di Firefox:** [Aggiungi LinkRelay a Firefox](https://addons.mozilla.org/firefox/addon/linkrelay/).

**Dal codice sorgente** (Chrome o Edge 116 o successivi):

1. Scarica questo repository (Code → Download ZIP) e decomprimilo, oppure clonalo con `git clone`.
2. Apri `chrome://extensions` (o `edge://extensions`) e attiva la **Modalità sviluppatore**.
3. Fai clic su **Carica estensione non pacchettizzata** e seleziona la cartella `linkrelay` (quella con `manifest.json`).
4. Blocca LinkRelay dal menu a forma di tessera di puzzle nella barra degli strumenti.

## Come si usa

1. Apri due finestre del browser.
2. Nella finestra in cui leggi, apri un sito web e fai clic sull’icona di LinkRelay (oppure premi <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>L</kbd>).
3. Scegli la finestra in cui devono aprirsi i link, poi premi **Invia i link**.
4. Fai clic su un link. Si apre nell’altra finestra, e l’icona mostra **ON** finché i link di questa scheda vengono inviati.

<p align="center">
  <img src="../../store-assets/store-2-setup.png" width="640" alt="Il pannello di LinkRelay: “Off for this tab”, il selettore “This tab” / “Whole window”, “Window 2” scelta come destinazione e il pulsante “Start sending links”.">
</p>

## Funzionalità

- **Una scheda o un’intera finestra.** Invia i link solo da questa scheda oppure da tutte le schede della finestra, comprese quelle che aprirai più tardi su siti consentiti.
- **Nuova scheda o una sola scheda riutilizzata.** Apri ogni link in una nuova scheda, oppure riutilizza sempre la stessa scheda dell’altra finestra. Le altre schede non vengono mai toccate.
- **Resta dove sei.** Scegli se passare alla nuova scheda e se portare quella finestra in primo piano.
- **Finestre con un nome:** “Finestra 2” può diventare “Ricerca”.
- **Pausa totale** con un clic, quando per un po’ i link devono aprirsi normalmente.
- **Elenchi di siti.** Consenti o blocca siti specifici, oppure invia i link solo dai siti che hai inserito nell’elenco.
- **I clic normali restano normali.** Ctrl+clic, Cmd+clic, clic con la rotellina, clic destro e link di download funzionano come sempre.
- **Apri sempre alcuni link nell’altra finestra.** Inserisci nell’elenco siti come `google.com/maps` e i link che vi puntano si aprono nell’altra finestra da qualsiasi pagina, senza avviare un percorso. Oppure elenca i siti in cui ogni link deve andare lì.
- **Alt+Shift+clic** (⌥⇧+clic su Mac) apre un singolo link nell’altra finestra.
- **Menu contestuale facoltativo:** “Apri il link nella finestra del percorso”.
- **12 lingue:** English, Bahasa Indonesia, Deutsch, Español, Français, Italiano, Português (Brasil), Русский, 日本語, 한국어, 简体中文, 繁體中文. L’interfaccia segue la lingua del browser, oppure ne scegli una nelle Impostazioni.
- **Tema chiaro e scuro**, e sei colori per l’icona nella barra degli strumenti.

## Privacy e autorizzazioni

LinkRelay non memorizza mai i link su cui fai clic né la cronologia di navigazione, e non invia nulla da nessuna parte. I percorsi restano nella memoria della sessione e finiscono quando chiudi il browser. Tutti i dettagli sono in [PRIVACY.md](../../linkrelay/PRIVACY.md) e [SECURITY.md](../../linkrelay/SECURITY.md).

| Autorizzazione | Perché |
|---|---|
| `activeTab` | Facendo clic sull’icona si ottiene un accesso temporaneo a quella sola scheda, così i clic sui suoi link possono essere inviati. |
| `scripting` | Aggiunge l’ascoltatore dei clic alla scheda che hai configurato. Legge solo l’indirizzo di un link su cui fai clic. |
| `storage` | Mantiene i percorsi nella memoria della sessione e salva le tue impostazioni su questo dispositivo. |
| `contextMenus` *(facoltativa)* | Solo se attivi il menu contestuale nelle Impostazioni. |
| Accesso ai siti *(facoltativo)* | Non compare nella richiesta di installazione. La pagina di benvenuto che si apre dopo l’installazione spiega perché LinkRelay ne ha bisogno e cosa non ne farà, poi chiede tutti i siti web; puoi scegliere **Non ora**. Puoi anche consentire un solo sito con **Consenti sempre …**, oppure tutti i siti web nelle Impostazioni, in modo che ogni scheda di una finestra possa inviare link. Puoi rimuoverlo in qualsiasi momento. |

## Lingue

L’interfaccia è disponibile in 12 lingue. Le traduzioni diverse da inglese, cinese e giapponese sono recenti e non sono ancora state riviste da madrelingua, quindi le correzioni sono molto gradite: apri una issue o una pull request su `linkrelay/lib/locales/<language>.js`. [CONTRIBUTING.md](../../CONTRIBUTING.md) spiega come aggiungere una nuova lingua.

## Sviluppo

Non c’è nessun passaggio di build e nessuna dipendenza a runtime: la cartella `linkrelay` è l’estensione. Node.js 22 o successivo serve solo per i test e gli strumenti.

```sh
cd linkrelay
npm test          # test unitari e di integrazione (node:test, un’API chrome.* finta)
npm run check     # controlli di sintassi e del manifest
npm run package   # dist/linkrelay-<version>.zip per il Chrome Web Store
```

`linkrelay/TESTING.md` elenca ciò che coprono i test automatici e contiene la checklist manuale per un browser reale. La guida utente dettagliata (stati del badge, accesso ai siti, precedenza delle regole, limitazioni note) è in [`linkrelay/README.md`](../../linkrelay/README.md), e la specifica originale del prodotto è in [`LinkRelay.md`](../../LinkRelay.md).

```
linkrelay/            l’estensione (carica questa cartella non pacchettizzata)
├── manifest.json
├── background.js     service worker
├── content.js        ascoltatore dei clic iniettato nelle schede con un percorso
├── popup.*  options.*  welcome.*  ui.css
├── lib/              instradamento, stato, autorizzazioni, i18n e locales/
├── _locales/         stringhe del manifest in 12 lingue
├── tests/            suite node:test e uno smoke test in un browser reale
└── tools/            script di controllo e di creazione del pacchetto
store-assets/         screenshot e riquadro promozionale per il Chrome Web Store
docs/media/           video di demo e di benvenuto, e i loro sorgenti
docs/store/           scheda dello store, motivazioni delle autorizzazioni, risposte sulla privacy
```

## Contribuire

Segnalazioni di bug, traduzioni e pull request sono benvenute. Leggi prima [CONTRIBUTING.md](../../CONTRIBUTING.md). LinkRelay segue di proposito poche regole: nessuna richiesta di rete, nessuna analisi, nessun codice remoto e nessuna autorizzazione che non gli serva.

## Licenza

Copyright (C) 2026 Eureky Labs

LinkRelay è software libero: puoi ridistribuirlo e/o modificarlo secondo i termini della GNU General Public License, versione 3, pubblicata dalla Free Software Foundation (GPL-3.0-only). È distribuito nella speranza che sia utile, ma SENZA ALCUNA GARANZIA, nemmeno la garanzia implicita di COMMERCIABILITÀ o IDONEITÀ A Uno SCOPO PARTICOLARE. Vedi [LICENSE](../../LICENSE). Il testo ufficiale della licenza è il testo inglese in LICENSE.

Il nome e il logo di Eureky Labs sono marchi di Eureky Labs e non rientrano nella GPL; vedi [TRADEMARKS.md](../../TRADEMARKS.md).

Materiale di terze parti:

- Il font [Inter](https://rsms.me/inter/) incluso è sotto la SIL Open Font License 1.1 ([`linkrelay/fonts/OFL.txt`](../../linkrelay/fonts/OFL.txt)).
- Le icone dell’interfaccia in `linkrelay/lib/icons.js` provengono da [Lucide](https://lucide.dev) (licenza ISC).
- La demo, gli screenshot e il video di benvenuto sono stati realizzati con il kit [Stageshow](https://github.com/benjitaylor/skills) (licenza MIT); i loro sorgenti sono in [`docs/media/source/`](../../docs/media/source/).
