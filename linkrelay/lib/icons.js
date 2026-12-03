/*
 * UI icons: Lucide (ISC License, Copyright (c) Lucide Contributors), fetched with
 * better-icons (Iconify). Stroke icons on a 24-unit grid, drawn in currentColor.
 * Built with createElementNS, never parsed from HTML strings.
 * `check` is Lucide's moved down half a unit, so it is centered in its box.
 */

const ICONS = Object.freeze({
  "check": [["path",{"d":"M4 12.5l5 5L20 6.5"}]],
  "arrow-right": [["path",{"d":"M5 12h14m-7-7l7 7l-7 7"}]],
  "pause": [["rect",{"width":"5","height":"18","x":"14","y":"3","rx":"1"}],["rect",{"width":"5","height":"18","x":"5","y":"3","rx":"1"}]],
  "play": [["path",{"d":"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"}]],
  "settings": [["path",{"d":"M9.671 4.136a2.34 2.34 0 0 1 4.659 0a2.34 2.34 0 0 0 3.319 1.915a2.34 2.34 0 0 1 2.33 4.033a2.34 2.34 0 0 0 0 3.831a2.34 2.34 0 0 1-2.33 4.033a2.34 2.34 0 0 0-3.319 1.915a2.34 2.34 0 0 1-4.659 0a2.34 2.34 0 0 0-3.32-1.915a2.34 2.34 0 0 1-2.33-4.033a2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"}],["circle",{"cx":"12","cy":"12","r":"3"}]],
  "circle-help": [["circle",{"cx":"12","cy":"12","r":"10"}],["path",{"d":"M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5m0 4h.01"}]],
  "plus": [["path",{"d":"M5 12h14m-7-7v14"}]],
  "chevron-down": [["path",{"d":"m6 9l6 6l6-6"}]],
  "rotate-cw": [["path",{"d":"M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"}],["path",{"d":"M21 3v5h-5"}]],
  "x": [["path",{"d":"M18 6L6 18M6 6l12 12"}]],
  "app-window": [["rect",{"width":"20","height":"16","x":"2","y":"4","rx":"2"}],["path",{"d":"M10 4v4M2 8h20M6 4v4"}]],
  "globe": [["circle",{"cx":"12","cy":"12","r":"10"}],["path",{"d":"M12 2a14.5 14.5 0 0 0 0 20a14.5 14.5 0 0 0 0-20M2 12h20"}]]
});

const SVG_NS = 'http://www.w3.org/2000/svg';

/** An inline <svg> for a named icon, hidden from assistive technology. */
export function icon(name) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', `i i-${name}`);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  for (const [tag, attrs] of ICONS[name] || []) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    svg.append(node);
  }
  return svg;
}

/** Put the icon named in [data-icon] at the start of each element (once). */
export function decorateIcons(root = document) {
  for (const node of root.querySelectorAll('[data-icon]')) {
    if (node.querySelector(':scope > svg.i')) continue;
    node.prepend(icon(node.dataset.icon));
  }
}

export const ICON_NAMES = Object.freeze(Object.keys(ICONS));
