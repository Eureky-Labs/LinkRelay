<p align="center">
  <img src="../../linkrelay/icons/icon-128.png" width="72" height="72" alt="">
</p>

<h1 align="center">LinkRelay – Abra links em outra janela</h1>

<p align="center">
  <sub>por</sub>&nbsp;
  <a href="https://eurekylabs.com"><picture><source media="(prefers-color-scheme: dark)" srcset="../../linkrelay/icons/maker/eureky-labs-reverse.svg"><img src="../../linkrelay/icons/maker/eureky-labs-color.svg" height="22" align="absmiddle" alt="Eureky Labs"></picture></a>
</p>

<p align="center">
  Clique em um link em uma janela do navegador. Ele abre na janela que você escolher.<br>
  A página em que você clicou continua onde está.
</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/kflaicgnamhmgffflgcaepgmfcibkadj"><img src="https://img.shields.io/chrome-web-store/v/kflaicgnamhmgffflgcaepgmfcibkadj?label=Chrome%20Web%20Store&color=2f6fed" alt="Chrome Web Store"></a>
  <a href="https://microsoftedge.microsoft.com/addons/detail/hpdndacppbgpnhfgedpnjpehmbmjjhli"><img src="https://img.shields.io/badge/dynamic/json?label=Edge%20Add-ons&prefix=v&query=%24.version&color=2f6fed&url=https%3A%2F%2Fmicrosoftedge.microsoft.com%2Faddons%2Fgetproductdetailsbycrxid%2Fhpdndacppbgpnhfgedpnjpehmbmjjhli" alt="Microsoft Edge Add-ons"></a>
  <a href="https://addons.mozilla.org/firefox/addon/linkrelay/"><img src="https://img.shields.io/amo/v/linkrelay?label=Firefox%20Add-ons&color=2f6fed" alt="Firefox Add-ons"></a>
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/license-GPL--3.0--only-blue" alt="Licença: GPL-3.0-only"></a>
  <img src="https://img.shields.io/badge/Chrome%20%7C%20Edge-116%2B-2f6fed" alt="Chrome e Edge 116 ou mais recente">
  <img src="https://img.shields.io/badge/Manifest-V3-2f6fed" alt="Manifest V3">
  <img src="https://img.shields.io/badge/languages-12-2f6fed" alt="12 idiomas de interface">
</p>

<p align="center">
  <a href="../../README.md">English</a> ·
  <a href="README.id.md">Bahasa Indonesia</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.it.md">Italiano</a> ·
  <b>Português (Brasil)</b> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="README.zh-TW.md">繁體中文</a>
</p>

<p align="center"><sub>Esta é uma tradução do <a href="../../README.md">README em inglês</a>. Se houver diferenças, a versão em inglês é a mais atual.</sub></p>

<p align="center">
  <img src="../../docs/media/lr-demo.gif" width="720" alt="LinkRelay em ação: na “Window 1”, o painel do LinkRelay está configurado para enviar links para a “Window 2”; ao clicar em “How tide tables are made” na “Window 1”, o link abre como uma nova guia na “Window 2”, e a “Window 1” continua como estava.">
</p>

Deixe resultados de busca, uma lista de leitura ou a documentação em uma janela e leia cada link em outra: em um segundo monitor, ao lado das suas anotações ou na janela em que você já está trabalhando. O LinkRelay é uma extensão para Chrome e Microsoft Edge. Ele roda inteiramente no seu navegador: sem conta, sem análise de uso e sem nenhuma requisição de rede própria.

## Instalação

**Chrome Web Store:** [Adicionar o LinkRelay ao Chrome](https://chromewebstore.google.com/detail/kflaicgnamhmgffflgcaepgmfcibkadj).

Se a proteção reforçada (Enhanced protection) do Chrome estiver ativada, a instalação pode mostrar “This extension is not trusted by Enhanced Safe Browsing”. O Chrome mostra esse aviso para extensões de desenvolvedores novos até que eles cumpram as políticas da loja por alguns meses ([Ajuda do Chrome](https://support.google.com/chrome/answer/2664769?hl=pt-BR)). Escolha **Continue to install** para adicionar o LinkRelay.

**Complementos do Microsoft Edge:** [Obter o LinkRelay para o Edge](https://microsoftedge.microsoft.com/addons/detail/hpdndacppbgpnhfgedpnjpehmbmjjhli).

**Complementos do Firefox:** [Adicionar o LinkRelay ao Firefox](https://addons.mozilla.org/firefox/addon/linkrelay/).

**A partir do código-fonte** (Chrome ou Edge 116+):

1. Baixe este repositório (Code → Download ZIP) e extraia o arquivo, ou use `git clone`.
2. Abra `chrome://extensions` (ou `edge://extensions`) e ative o **Modo do desenvolvedor**.
3. Clique em **Carregar sem compactação** e selecione a pasta `linkrelay` (a que contém o `manifest.json`).
4. Fixe o LinkRelay na barra de ferramentas pelo menu com o ícone de peça de quebra-cabeça.

## Como usar

1. Abra duas janelas do navegador.
2. Na janela em que você lê, abra um site e clique no ícone do LinkRelay (ou pressione <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>L</kbd>).
3. Escolha a janela em que os links devem abrir e clique em **Começar a enviar links**.
4. Clique em um link. Ele abre na outra janela, e o ícone mostra **ON** enquanto os links desta guia estão sendo enviados.

<p align="center">
  <img src="../../store-assets/store-2-setup.png" width="640" alt="O painel do LinkRelay: “Off for this tab”, o seletor This tab / Whole window, a “Window 2” selecionada como destino e o botão “Start sending links”.">
</p>

## Recursos

- **Uma guia ou a janela inteira.** Envie links só desta guia ou de todas as guias da janela, inclusive as que você abrir depois em sites que você permitiu.
- **Nova guia ou uma guia reutilizada.** Abra cada link em uma nova guia ou continue reutilizando uma única guia na outra janela. As outras guias nunca são alteradas.
- **Fique onde está.** Escolha se quer ir para a nova guia e se a janela de destino deve vir para a frente.
- **Janelas com nome**, para que “Janela 2” possa virar “Pesquisa”.
- **Pausar tudo** com um clique quando os links devem abrir normalmente por um tempo.
- **Listas de sites.** Permita ou bloqueie sites específicos, ou envie links apenas dos sites que estão na sua lista.
- **Cliques normais continuam normais.** Ctrl+clique, Cmd+clique, clique com o botão do meio, clique com o botão direito e links de download funcionam como sempre.
- **Abra sempre alguns links na outra janela.** Liste sites como `google.com/maps`, e os links para eles abrem na outra janela a partir de qualquer página, sem iniciar uma rota. Ou liste os sites em que todo link deve ir para lá.
- **Alt+Shift+clique** (⌥⇧+clique no Mac) abre um único link na outra janela.
- **Menu de clique direito opcional:** “Abrir link na janela da rota”.
- **12 idiomas:** English, Bahasa Indonesia, Deutsch, Español, Français, Italiano, Português (Brasil), Русский, 日本語, 한국어, 简体中文, 繁體中文. A interface segue o idioma do seu navegador, ou você pode escolher um em Configurações.
- **Modo claro e escuro** e seis cores para o ícone da barra de ferramentas.

## Privacidade e permissões

O LinkRelay nunca guarda os links em que você clica nem o seu histórico de navegação, e não envia nada para lugar nenhum. As rotas ficam na memória da sessão e acabam quando você fecha o navegador. Os detalhes completos estão em [PRIVACY.md](../../linkrelay/PRIVACY.md) e [SECURITY.md](../../linkrelay/SECURITY.md).

| Permissão | Por quê |
|---|---|
| `activeTab` | Clicar no ícone dá acesso temporário àquela guia, para que os cliques em links dela possam ser enviados. |
| `scripting` | Adiciona o listener de cliques à guia que você configurou. Ele lê apenas o endereço do link em que você clica. |
| `storage` | Guarda as rotas na memória da sessão e salva as suas configurações neste dispositivo. |
| `contextMenus` *(opcional)* | Só se você ativar o menu de clique direito em Configurações. |
| Acesso a sites *(opcional)* | Não aparece na tela de instalação. A página de boas-vindas que abre após a instalação explica por que o LinkRelay precisa dele e o que não fará com ele, e então pede todos os sites; você pode escolher **Agora não**. Você também pode permitir um único site com **Sempre permitir**, ou todos os sites em Configurações, para que todas as guias de uma janela possam enviar links. Você pode removê-lo a qualquer momento. |

## Idiomas

A interface está disponível em 12 idiomas. As traduções além do inglês, do chinês e do japonês são novas e ainda não foram revisadas por falantes nativos, então correções são muito bem-vindas: abra uma issue ou um pull request para `linkrelay/lib/locales/<idioma>.js`. O [CONTRIBUTING.md](../../CONTRIBUTING.md) explica como adicionar um novo idioma.

## Desenvolvimento

Não há etapa de build nem dependências em tempo de execução: a pasta `linkrelay` é a extensão. O Node.js 22 ou mais recente só é necessário para os testes e as ferramentas.

```sh
cd linkrelay
npm test          # testes unitários e de integração (node:test, uma API chrome.* simulada)
npm run check     # verificações de sintaxe e do manifest
npm run package   # dist/linkrelay-<version>.zip para a Chrome Web Store
```

`linkrelay/TESTING.md` lista o que os testes automatizados cobrem e o checklist manual para um navegador real. O guia do usuário detalhado (estados do selo, acesso a sites, precedência das regras, limitações conhecidas) está em [`linkrelay/README.md`](../../linkrelay/README.md), e a especificação original do produto está em [`LinkRelay.md`](../../LinkRelay.md).

```
linkrelay/            a extensão (carregue esta pasta sem compactação)
├── manifest.json
├── background.js     service worker
├── content.js        listener de cliques injetado nas guias com rota
├── popup.*  options.*  welcome.*  ui.css
├── lib/              roteamento, estado, permissões, i18n e locales/
├── _locales/         textos do manifest em 12 idiomas
├── tests/            suítes node:test e um smoke test em navegador real
└── tools/            scripts de verificação e empacotamento
store-assets/         capturas de tela e banner promocional da Chrome Web Store
docs/media/           vídeos de demonstração e de boas-vindas, e seus arquivos-fonte
docs/store/           ficha da loja, justificativas de permissões, respostas de privacidade
```

## Contribuindo

Relatos de bugs, traduções e pull requests são bem-vindos. Leia o [CONTRIBUTING.md](../../CONTRIBUTING.md) antes. O LinkRelay segue algumas regras de propósito: nada de requisições de rede, nada de análise de uso, nada de código remoto e nenhuma permissão que ele não precise.

## Licença

Copyright (C) 2026 Eureky Labs

O LinkRelay é software livre: você pode redistribuí-lo e/ou modificá-lo sob os termos da GNU General Public License, versão 3, publicada pela Free Software Foundation (GPL-3.0-only). Ele é distribuído na esperança de que seja útil, mas SEM QUALQUER GARANTIA; sem sequer a garantia implícita de COMERCIALIZAÇÃO ou ADEQUAÇÃO A UMA FINALIDADE ESPECÍFICA. Veja [LICENSE](../../LICENSE). O texto em inglês da licença em LICENSE é o oficial.

O nome e o logotipo da Eureky Labs são marcas da Eureky Labs e não estão cobertos pela GPL; veja [TRADEMARKS.md](../../TRADEMARKS.md).

Material de terceiros:

- A fonte [Inter](https://rsms.me/inter/) incluída está sob a SIL Open Font License 1.1 ([`linkrelay/fonts/OFL.txt`](../../linkrelay/fonts/OFL.txt)).
- Os ícones da interface em `linkrelay/lib/icons.js` são do [Lucide](https://lucide.dev) (Licença ISC).
- A demonstração, as capturas de tela e o vídeo de boas-vindas foram feitos com o kit [Stageshow](https://github.com/benjitaylor/skills) (Licença MIT); os arquivos-fonte estão em [`docs/media/source/`](../../docs/media/source/).
