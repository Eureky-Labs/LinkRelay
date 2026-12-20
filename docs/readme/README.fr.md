<p align="center">
  <img src="../../linkrelay/icons/icon-128.png" width="72" height="72" alt="">
</p>

<h1 align="center">LinkRelay – Liens dans une autre fenêtre</h1>

<p align="center">
  <sub>par</sub>&nbsp;
  <a href="https://eurekylabs.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../linkrelay/icons/maker/eureky-labs-reverse.svg"><img src="../../linkrelay/icons/maker/eureky-labs-color.svg" height="22" align="absmiddle" alt="Eureky Labs"></picture></a>
</p>

<p align="center">
  Cliquez sur un lien dans une fenêtre du navigateur. Il s’ouvre dans la fenêtre que vous choisissez.<br>
  La page sur laquelle vous avez cliqué reste en place.
</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/kflaicgnamhmgffflgcaepgmfcibkadj"><img src="https://img.shields.io/chrome-web-store/v/kflaicgnamhmgffflgcaepgmfcibkadj?label=Chrome%20Web%20Store&color=2f6fed" alt="Chrome Web Store"></a>
  <a href="https://microsoftedge.microsoft.com/addons/detail/hpdndacppbgpnhfgedpnjpehmbmjjhli"><img src="https://img.shields.io/badge/dynamic/json?label=Edge%20Add-ons&prefix=v&query=%24.version&color=2f6fed&url=https%3A%2F%2Fmicrosoftedge.microsoft.com%2Faddons%2Fgetproductdetailsbycrxid%2Fhpdndacppbgpnhfgedpnjpehmbmjjhli" alt="Microsoft Edge Add-ons"></a>
  <a href="https://addons.mozilla.org/firefox/addon/linkrelay/"><img src="https://img.shields.io/amo/v/linkrelay?label=Firefox%20Add-ons&color=2f6fed" alt="Firefox Add-ons"></a>
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/license-GPL--3.0--only-blue" alt="Licence : GPL-3.0-only"></a>
  <img src="https://img.shields.io/badge/Chrome%20%7C%20Edge-116%2B-2f6fed" alt="Chrome et Edge 116 ou version ultérieure">
  <img src="https://img.shields.io/badge/Manifest-V3-2f6fed" alt="Manifest V3">
  <img src="https://img.shields.io/badge/languages-12-2f6fed" alt="12 langues d’interface">
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <a href="README.id.md">Bahasa Indonesia</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.es.md">Español</a> ·
  <b>Français</b> ·
  <a href="README.it.md">Italiano</a> ·
  <a href="README.pt-BR.md">Português (Brasil)</a> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="README.zh-TW.md">繁體中文</a>
</p>

<p align="center"><sub>Ceci est une traduction du <a href="../../README.md">README en anglais</a>. En cas de différence, la version anglaise fait foi.</sub></p>

<p align="center">
  <img src="../../docs/media/lr-demo.gif" width="720" alt="LinkRelay en action : dans « Window 1 », le panneau LinkRelay est réglé pour envoyer les liens vers « Window 2 ». Un clic sur « How tide tables are made » dans « Window 1 » ouvre la page dans un nouvel onglet de « Window 2 », tandis que « Window 1 » ne bouge pas.">
</p>

Gardez des résultats de recherche, une liste de lecture ou une documentation dans une fenêtre et lisez chaque lien dans une autre : sur un second écran, à côté de vos notes ou dans la fenêtre où vous travaillez déjà. LinkRelay est une extension pour Chrome et Microsoft Edge. Elle fonctionne entièrement dans votre navigateur : aucun compte, aucune analyse et aucune requête réseau propre.

## Installation

**Chrome Web Store :** [Ajouter LinkRelay à Chrome](https://chromewebstore.google.com/detail/kflaicgnamhmgffflgcaepgmfcibkadj).

Si la protection renforcée (Enhanced protection) de Chrome est activée, l’installation peut afficher « This extension is not trusted by Enhanced Safe Browsing ». Chrome affiche ce message pour les extensions des nouveaux développeurs, jusqu’à ce qu’ils aient respecté les règles du store pendant quelques mois ([aide Chrome](https://support.google.com/chrome/answer/2664769?hl=fr)). Choisissez **Continue to install** pour ajouter LinkRelay.

**Modules complémentaires Microsoft Edge :** [Obtenir LinkRelay pour Edge](https://microsoftedge.microsoft.com/addons/detail/hpdndacppbgpnhfgedpnjpehmbmjjhli).

**Modules complémentaires Firefox :** [Ajouter LinkRelay à Firefox](https://addons.mozilla.org/firefox/addon/linkrelay/).

**Depuis les sources** (Chrome ou Edge 116 et versions ultérieures) :

1. Téléchargez ce dépôt (Code → Download ZIP) et décompressez-le, ou clonez-le avec `git clone`.
2. Ouvrez `chrome://extensions` (ou `edge://extensions`) et activez le **Mode développeur**.
3. Cliquez sur **Charger l'extension non empaquetée** et sélectionnez le dossier `linkrelay` (celui qui contient `manifest.json`).
4. Épinglez LinkRelay depuis le menu en forme de pièce de puzzle de la barre d’outils.

## Utilisation

1. Ouvrez deux fenêtres du navigateur.
2. Dans la fenêtre où vous lisez, ouvrez un site web et cliquez sur l’icône LinkRelay (ou appuyez sur <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>L</kbd>).
3. Choisissez la fenêtre dans laquelle les liens doivent s’ouvrir, puis appuyez sur **Envoyer les liens**.
4. Cliquez sur un lien. Il s’ouvre dans l’autre fenêtre, et l’icône affiche **ON** tant que les liens de cet onglet sont envoyés.

<p align="center">
  <img src="../../store-assets/store-2-setup.png" width="640" alt="Le panneau LinkRelay : « Off for this tab », le sélecteur « This tab » / « Whole window », « Window 2 » choisie comme destination et le bouton « Start sending links ».">
</p>

## Fonctionnalités

- **Un onglet ou toute une fenêtre.** Envoyez les liens de cet onglet seulement, ou de tous les onglets de la fenêtre, y compris ceux que vous ouvrirez plus tard sur des sites autorisés.
- **Nouvel onglet ou un seul onglet réutilisé.** Ouvrez chaque lien dans un nouvel onglet, ou réutilisez toujours le même onglet de l’autre fenêtre. Les autres onglets ne sont jamais touchés.
- **Restez où vous êtes.** Choisissez si l’on passe au nouvel onglet et si cette fenêtre passe au premier plan.
- **Fenêtres nommées :** « Fenêtre 2 » peut devenir « Recherche ».
- **Tout suspendre** en un clic quand les liens doivent s’ouvrir normalement pendant un moment.
- **Listes de sites.** Autorisez ou bloquez des sites précis, ou n’envoyez les liens que depuis les sites de votre liste.
- **Les clics normaux restent normaux.** Ctrl+clic, Cmd+clic, clic central, clic droit et liens de téléchargement fonctionnent comme d’habitude.
- **Ouvrez toujours certains liens dans l’autre fenêtre.** Listez des sites comme `google.com/maps`, et les liens vers ces sites s’ouvrent dans l’autre fenêtre depuis n’importe quelle page, sans démarrer de redirection. Ou listez les sites dont tous les liens doivent y aller.
- **Alt+Shift+clic** (⌥⇧+clic sur Mac) ouvre un seul lien dans l’autre fenêtre.
- **Menu contextuel facultatif :** « Ouvrir le lien dans la fenêtre de la redirection ».
- **12 langues :** English, Bahasa Indonesia, Deutsch, Español, Français, Italiano, Português (Brasil), Русский, 日本語, 한국어, 简体中文, 繁體中文. L’interface suit la langue de votre navigateur, ou vous en choisissez une dans les Paramètres.
- **Mode clair et mode sombre**, et six couleurs pour l’icône de la barre d’outils.

## Confidentialité et autorisations

LinkRelay ne conserve jamais les liens sur lesquels vous cliquez ni votre historique de navigation, et n’envoie rien nulle part. Les redirections sont conservées dans la mémoire de la session et prennent fin à la fermeture du navigateur. Tous les détails se trouvent dans [PRIVACY.md](../../linkrelay/PRIVACY.md) et [SECURITY.md](../../linkrelay/SECURITY.md).

| Autorisation | Pourquoi |
|---|---|
| `activeTab` | Un clic sur l’icône donne un accès temporaire à cet onglet seulement, afin que les clics sur ses liens puissent être envoyés. |
| `scripting` | Ajoute l’écouteur de clics à l’onglet que vous avez configuré. Il ne lit que l’adresse d’un lien sur lequel vous cliquez. |
| `storage` | Conserve les redirections dans la mémoire de la session et enregistre vos paramètres sur cet appareil. |
| `contextMenus` *(facultative)* | Uniquement si vous activez le menu contextuel dans les Paramètres. |
| Accès aux sites *(facultatif)* | Absent de la fenêtre d’installation. La page d’accueil qui s’ouvre après l’installation explique pourquoi LinkRelay en a besoin et ce qu’il n’en fera pas, puis demande tous les sites web ; vous pouvez choisir **Pas maintenant**. Vous pouvez aussi autoriser un seul site avec **Toujours autoriser …**, ou tous les sites web dans les Paramètres, afin que tous les onglets d’une fenêtre puissent envoyer des liens. Vous pouvez le retirer à tout moment. |

## Langues

L’interface existe en 12 langues. Les traductions autres que l’anglais, le chinois et le japonais sont récentes et n’ont pas encore été relues par des locuteurs natifs. Les corrections sont donc les bienvenues : ouvrez une issue ou une pull request sur `linkrelay/lib/locales/<language>.js`. [CONTRIBUTING.md](../../CONTRIBUTING.md) explique comment ajouter une nouvelle langue.

## Développement

Il n’y a pas d’étape de compilation ni de dépendances à l’exécution : le dossier `linkrelay` est l’extension. Node.js 22 ou version ultérieure n’est nécessaire que pour les tests et les outils.

```sh
cd linkrelay
npm test          # tests unitaires et d’intégration (node:test, une fausse API chrome.*)
npm run check     # vérifications de la syntaxe et du manifeste
npm run package   # dist/linkrelay-<version>.zip pour le Chrome Web Store
```

`linkrelay/TESTING.md` indique ce que couvrent les tests automatisés et contient la liste de contrôle manuelle pour un vrai navigateur. Le guide d’utilisation détaillé (états du badge, accès aux sites, priorité des règles, limitations connues) se trouve dans [`linkrelay/README.md`](../../linkrelay/README.md), et la spécification d’origine du produit dans [`LinkRelay.md`](../../LinkRelay.md).

```
linkrelay/            l’extension (chargez ce dossier non empaqueté)
├── manifest.json
├── background.js     service worker
├── content.js        écouteur de clics injecté dans les onglets redirigés
├── popup.*  options.*  welcome.*  ui.css
├── lib/              routage, état, autorisations, i18n et locales/
├── _locales/         textes du manifeste en 12 langues
├── tests/            suites node:test et un test de fumée en vrai navigateur
└── tools/            scripts de vérification et de création du paquet
store-assets/         captures d’écran et vignette promo du Chrome Web Store
docs/media/           vidéos de démonstration et d’accueil, et leurs sources
docs/store/           fiche du store, justification des autorisations, réponses sur la confidentialité
```

## Contribuer

Les rapports de bugs, les traductions et les pull requests sont les bienvenus. Lisez d’abord [CONTRIBUTING.md](../../CONTRIBUTING.md). LinkRelay s’en tient volontairement à quelques règles : aucune requête réseau, aucune analyse, aucun code distant et aucune autorisation dont il n’a pas besoin.

## Licence

Copyright (C) 2026 Eureky Labs

LinkRelay est un logiciel libre : vous pouvez le redistribuer et/ou le modifier selon les termes de la Licence Publique Générale GNU, version 3, publiée par la Free Software Foundation (GPL-3.0-only). Il est distribué dans l’espoir qu’il sera utile, mais SANS AUCUNE GARANTIE, pas même la garantie implicite de QUALITÉ MARCHANDE ou d’ADÉQUATION À UN USAGE PARTICULIER. Voir [LICENSE](../../LICENSE). Le texte anglais de la licence dans LICENSE est le texte officiel.

Le nom et le logo Eureky Labs sont des marques d’Eureky Labs et ne sont pas couverts par la GPL ; voir [TRADEMARKS.md](../../TRADEMARKS.md).

Éléments tiers :

- La police [Inter](https://rsms.me/inter/) incluse est sous SIL Open Font License 1.1 ([`linkrelay/fonts/OFL.txt`](../../linkrelay/fonts/OFL.txt)).
- Les icônes de l’interface dans `linkrelay/lib/icons.js` proviennent de [Lucide](https://lucide.dev) (licence ISC).
- La démo, les captures d’écran et la vidéo d’accueil ont été réalisées avec le kit [Stageshow](https://github.com/benjitaylor/skills) (licence MIT) ; leurs sources sont dans [`docs/media/source/`](../../docs/media/source/).
