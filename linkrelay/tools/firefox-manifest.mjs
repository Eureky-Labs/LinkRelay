/*
 * Derives the Firefox manifest from manifest.json (the Chrome / Edge one), so
 * the two can't drift apart. Used by tools/package.mjs, the Firefox smoke test
 * and tests/manifest.test.js.
 *
 * Differences, and why:
 *  - background: Firefox has no `service_worker`; it runs the same module as an
 *    event page (`scripts`). Chrome before 121 rejects `scripts` in MV3 and
 *    LinkRelay supports Chrome 116, so the Chrome manifest can't carry both.
 *  - `minimum_chrome_version` is dropped (Firefox warns about unknown keys);
 *    `browser_specific_settings.gecko.strict_min_version` takes its place.
 *    140 is the first Firefox that reads `data_collection_permissions`, and it
 *    covers everything else LinkRelay uses (`optional_host_permissions` 128,
 *    `commands.openShortcutSettings` 137). 140 is an ESR release.
 *  - `gecko.id` is the add-on's permanent ID on addons.mozilla.org. Never change it.
 *  - `data_collection_permissions` declares that nothing is collected; AMO
 *    requires the key for new add-ons.
 *  - The right-click menu permission is `menus`, and it is required: Firefox
 *    can't make `menus` or `contextMenus` optional (its schema allows only
 *    `menus.overrideContext`). It shows no install prompt and gives no access
 *    to pages. The menu stays opt-in through a stored setting instead (see
 *    menuSwitchIsPermission in lib/permissions.js).
 */
export const GECKO_ID = 'linkrelay@eurekylabs.com';
export const FIREFOX_MIN_VERSION = '140.0';

export function firefoxManifest(chromeManifest) {
  const m = structuredClone(chromeManifest);
  const { service_worker: script, type } = m.background;
  m.background = { scripts: [script], ...(type ? { type } : {}) };
  delete m.minimum_chrome_version;
  if (m.optional_permissions?.includes('contextMenus')) {
    m.optional_permissions = m.optional_permissions.filter((p) => p !== 'contextMenus');
    m.permissions = [...m.permissions, 'menus'];
    if (!m.optional_permissions.length) delete m.optional_permissions;
  }
  m.browser_specific_settings = {
    gecko: {
      id: GECKO_ID,
      strict_min_version: FIREFOX_MIN_VERSION,
      data_collection_permissions: { required: ['none'] }
    }
  };
  return m;
}
