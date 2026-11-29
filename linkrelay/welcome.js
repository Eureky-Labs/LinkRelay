/* Welcome page (opened once, on install; also from the panel's "How it works"). */

import { createTranslator } from './lib/i18n.js';
import { $, loadLanguage, loadIconColor, translateDocument, fillLanguageSelect, bindLanguageSelect, reveal } from './lib/page.js';
import { decorateIcons } from './lib/icons.js';

const reduceMotion = () => globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

function applyLanguage(t, language) {
  translateDocument(t);
  decorateIcons();
  fillLanguageSelect($('language'), language, t);
  $('mini-dest-2').textContent = t('window.label', { n: 2 });
  $('mini-meta-2').textContent = `${t.count('tabs', 4)} · ${t('dest.lastUsed')}`;
  $('mini-dest-3').textContent = t('window.label', { n: 3 });
  $('mini-meta-3').textContent = t.count('tabs', 1);
  $('version').textContent = t('common.version', { version: chrome.runtime.getManifest().version });
}

/** The two-window sequence: once after the hero settles, again on hover. */
function setupDuo() {
  const duo = $('duo');
  const finish = () => { duo.classList.remove('is-playing'); duo.classList.add('is-done'); };
  const play = () => {
    if (reduceMotion()) { finish(); return; }
    if (duo.classList.contains('is-playing')) return;
    duo.classList.remove('is-done');
    void duo.offsetWidth; // restart the CSS animations
    duo.classList.add('is-playing');
  };
  duo.querySelector('.win__arrived').addEventListener('animationend', finish);
  duo.addEventListener('mouseenter', play);
  setTimeout(play, reduceMotion() ? 0 : 1100);
}

async function main() {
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
