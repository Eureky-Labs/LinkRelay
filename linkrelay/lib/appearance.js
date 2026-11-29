/*
 * Toolbar icon color. The mark ("Depth Pass / Landing", designed in
 * OpenDesign) ships in six colorways under icons/colors/<color>/. Blue is the
 * main color and the tile is the default style: the manifest's toolbar icon
 * and the store / extensions-page icon. Other choices are applied to the
 * toolbar with chrome.action.setIcon.
 */

export const ICON_COLORS = Object.freeze(['blue', 'ink', 'orange', 'teal', 'berry', 'violet']);
export const DEFAULT_ICON_COLOR = 'blue';
export const ICON_COLOR_KEY = 'iconColor';

/** Toolbar icon style: the mark on its tile (default) or the transparent mark. */
export const ICON_STYLES = Object.freeze(['tile', 'clear']);
export const DEFAULT_ICON_STYLE = 'tile';
export const ICON_STYLE_KEY = 'iconStyle';

export function sanitizeIconStyle(value) {
  return ICON_STYLES.includes(value) ? value : DEFAULT_ICON_STYLE;
}

export async function readIconStyle(localArea) {
  try {
    const data = await localArea.get(ICON_STYLE_KEY);
    return sanitizeIconStyle(data[ICON_STYLE_KEY]);
  } catch {
    return DEFAULT_ICON_STYLE;
  }
}

export async function writeIconStyle(localArea, value) {
  const clean = sanitizeIconStyle(value);
  await localArea.set({ [ICON_STYLE_KEY]: clean });
  return clean;
}

export function sanitizeIconColor(value) {
  return ICON_COLORS.includes(value) ? value : DEFAULT_ICON_COLOR;
}

export async function readIconColor(localArea) {
  try {
    const data = await localArea.get(ICON_COLOR_KEY);
    return sanitizeIconColor(data[ICON_COLOR_KEY]);
  } catch {
    return DEFAULT_ICON_COLOR;
  }
}

export async function writeIconColor(localArea, value) {
  const clean = sanitizeIconColor(value);
  await localArea.set({ [ICON_COLOR_KEY]: clean });
  return clean;
}

/** PNG paths for chrome.action.setIcon (SVG is not accepted there). */
export function toolbarIconPaths(color, style = DEFAULT_ICON_STYLE) {
  const c = sanitizeIconColor(color);
  const s = sanitizeIconStyle(style) === 'tile' ? 'toolbar-tile' : 'toolbar';
  return { 16: `icons/colors/${c}/${s}-16.png`, 32: `icons/colors/${c}/${s}-32.png` };
}

/** The tiled mark (brand marks inside extension pages). */
export function tileIconPath(color) {
  return `icons/colors/${sanitizeIconColor(color)}/tile.svg`;
}

/** The toolbar mark as the user set it (pictures of the toolbar, previews). */
export function toolbarMarkPath(color, style = DEFAULT_ICON_STYLE) {
  const c = sanitizeIconColor(color);
  return sanitizeIconStyle(style) === 'tile' ? `icons/colors/${c}/tile.svg` : `icons/colors/${c}/clear.svg`;
}
