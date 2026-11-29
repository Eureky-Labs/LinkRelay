/* Welcome page (opened once, on install; also from the panel's "How it works"). */

import { createTranslator } from './lib/i18n.js';
import { $, IS_FIREFOX, loadLanguage, loadIconColor, translateDocument, fillLanguageSelect, bindLanguageSelect, fillVersionLine, reveal } from './lib/page.js';
import { decorateIcons } from './lib/icons.js';

function applyLanguage(t, language) {
  translateDocument(t);
  decorateIcons();
  fillLanguageSelect($('language'), language, t);
  $('mini-dest-2').textContent = t('window.label', { n: 2 });
  $('mini-meta-2').textContent = `${t.count('tabs', 4)} · ${t('dest.lastUsed')}`;
  $('mini-dest-3').textContent = t('window.label', { n: 3 });
  $('mini-meta-3').textContent = t.count('tabs', 1);
  fillVersionLine($('version'), t);
}

/** The hero video: loops on its own; paused under reduced motion. */
function setupDuo() {
  const video = $('duo').querySelector('video');
  if (!video) return;
  const query = globalThis.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  const sync = () => {
    if (query && query.matches) video.pause();
    else video.play().catch(() => {});
  };
  query?.addEventListener('change', sync);
  sync();
}

async function main() {
  // The supported-browsers line names the browser this build is for.
  if (IS_FIREFOX) document.querySelector('[data-i18n="welcome.fact"]')?.setAttribute('data-i18n', 'welcome.factFirefox');
  try {
    const [language] = await Promise.all([loadLanguage(), loadIconColor()]);
    applyLanguage(createTranslator(language.locale), language);
    bindLanguageSelect($('language'), applyLanguage);
    $('open-settings').addEventListener('click', () => chrome.runtime.openOptionsPage());
    setupDuo();
  } finally {
    reveal();
  }
}

main();
