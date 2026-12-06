#!/usr/bin/env node
// Check the store stills in one language for text that doesn't fit: cut by the
// frame or a clipping box, spilling out of its button, card or window, a last
// line of one or two characters, copy over a window, or a stage without lang=.
// Run from the Stageshow checkout with `npm run dev` up:
//   node scripts/check-text.mjs <preview-url> <lang> [--stress]
// --stress makes every string 40% longer, to prove the checks catch spills.
// Exits 1 when anything is found.
import { launch } from './browser.mjs'

const [base, lang = 'en', ...flags] = process.argv.slice(2)
if (!base) {
  console.error('usage: node scripts/check-text.mjs <preview-url> <lang> [--stress]')
  process.exit(2)
}
const stress = flags.includes('--stress')
const scenes = lang === 'en' ? ['lr-store', 'lr-marquee'] : ['lr-store']

const browser = await launch()
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 })
const findings = []

for (const scene of scenes) {
  await page.goto(`${base.replace(/\/$/, '')}/?capture=${scene}&still=1&lang=${encodeURIComponent(lang)}${stress ? '&stress=1' : ''}`)
  await page.waitForSelector('.ss-stage')
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(600)
  findings.push(...(await page.evaluate(audit, lang)))
}
await browser.close()

for (const f of findings) console.log(f)
console.log(findings.length ? `check-text ${lang}${stress ? ' (stress)' : ''}: ${findings.length} finding(s)` : `check-text ${lang}${stress ? ' (stress)' : ''}: clean`)
process.exit(findings.length ? 1 : 0)

/** Runs in the page. Returns one line per finding. */
function audit(lang) {
  const out = []
  // Boxes text must stay inside; ellipsis boxes (tab titles, the Options summary) truncate on purpose
  const BOXES = '.lr-popup, .lr-panel, .lr-card, .lr-nav, .lr-dest, .lr-btn, .lr-state, .lr-seg, .lr-list > li, .ss-window, .lrs-copy, .lrs-menu, .lrs-label, .lrm-copy, .lrm-label'
  // Text whose last line is checked: the scenes' copy, and the popup's status
  // card (the real popup sets p { text-wrap: pretty }, so it has no stubs either)
  const STUBS = '.lrs-h, .lrs-sub, .lrs-sentence, .lrm-line, .lr-facts li, .lr-card__head p, .lrs-article__title, .lrm-article__title, .lrs-page__title, .lr-state__title, .lr-state__body'
  // Glyph boxes of large type are taller than a tight line box, so the vertical test allows for that
  const inside = (a, b, slack = 1, vslack = slack) => a.left >= b.left - slack && a.right <= b.right + slack && a.top >= b.top - vslack && a.bottom <= b.bottom + vslack
  const meets = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom

  for (const stage of document.querySelectorAll('.ss-stage')) {
    const id = stage.closest('[id]')?.id ?? 'stage'
    const s = stage.getBoundingClientRect()
    const say = (msg) => out.push(`[${id}] ${msg}`)
    const where = (el) => `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : ''}`

    if (stage.closest('[lang]')?.getAttribute('lang') !== lang && !(lang === 'en' && !stage.closest('[lang]'))) say(`lang: stage is not inside lang="${lang}"`)

    const walker = document.createTreeWalker(stage, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.textContent.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) })
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const el = node.parentElement
      const cs = getComputedStyle(el)
      if (cs.visibility === 'hidden' || cs.display === 'none' || el.closest('[aria-hidden="true"]')) continue
      const range = document.createRange()
      range.selectNodeContents(node)
      const rects = [...range.getClientRects()].filter((r) => r.width > 0.5)
      if (!rects.length) continue
      const text = node.textContent.trim().slice(0, 40)
      const vslack = parseFloat(cs.fontSize) * 0.35
      let ellipsis = false
      for (let a = el; a && a !== stage; a = a.parentElement) if (getComputedStyle(a).textOverflow === 'ellipsis') ellipsis = true
      if (ellipsis) continue
      for (const r of rects) {
        if (!inside(r, s, 1, vslack)) { say(`cut by the frame: "${text}" in ${where(el)}`); break }
      }
      // Clipped by an overflow box, or spilling out of a box it belongs in
      for (let a = el; a && a !== stage; a = a.parentElement) {
        const acs = getComputedStyle(a)
        const clips = acs.overflowX !== 'visible' || acs.overflowY !== 'visible'
        if (!clips && !a.matches(BOXES)) continue
        const b = a.getBoundingClientRect()
        // A box that runs off the stage only has to hold its text inside the stage
        const box = { left: Math.max(b.left, s.left), right: Math.min(b.right, s.right), top: Math.max(b.top, s.top), bottom: Math.min(b.bottom, s.bottom) }
        if (rects.some((r) => !inside(r, b, 1, vslack) && meets(r, box))) { say(`${clips ? 'clipped by' : 'spills out of'} ${where(a)}: "${text}"`); break }
      }
    }

    // A last line of one or two characters ("束。", "it")
    for (const el of stage.querySelectorAll(STUBS)) {
      const chars = []
      const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
      for (let n = tw.nextNode(); n; n = tw.nextNode()) for (let i = 0; i < n.length; i++) chars.push([n, i])
      const tops = []
      for (const [n, i] of chars) {
        if (!n.textContent[i].trim()) continue
        const r = document.createRange()
        r.setStart(n, i)
        r.setEnd(n, i + 1)
        const rect = r.getBoundingClientRect()
        if (rect.width) tops.push([Math.round(rect.top), n.textContent[i]])
      }
      const lines = [...new Set(tops.map(([t]) => t))]
      if (lines.length < 2) continue
      // Read the last line from the text itself (tops skipped spaces, so words run together)
      const lastTop = lines[lines.length - 1]
      let last = ''
      for (const [n, i] of chars) {
        const r = document.createRange()
        r.setStart(n, i)
        r.setEnd(n, i + 1)
        const rect = r.getBoundingClientRect()
        if (Math.round(rect.top) === lastTop || (!rect.width && last)) last += n.textContent[i]
      }
      last = last.trim()
      const letters = [...last.replace(/[\p{P}\p{S}\s]/gu, '')]
      // A stub: one character once punctuation is set aside ("結」。"), or one short word ("there.")
      if (letters.length <= 1 || (!/\s/.test(last) && /^[\p{Script=Latin}\p{Script=Cyrillic}]/u.test(letters[0] ?? '') && letters.length <= 6)) say(`stub last line "${last}" in ${where(el)}`)
    }

    // A side sub of two or more sentences keeps its first sentence on one line
    for (const sub of stage.querySelectorAll('.lrs-copy--side .lrs-sub')) {
      const sentences = sub.querySelectorAll('.lrs-sentence')
      if (sentences.length < 2) continue
      const r = document.createRange()
      r.selectNodeContents(sentences[0])
      const tops = new Set([...r.getClientRects()].filter((x) => x.width > 0.5).map((x) => Math.round(x.top)))
      if (tops.size > 1) say(`first sentence wraps: "${sentences[0].textContent.slice(0, 40)}"`)
    }

    // Copy over the product, and the clicked link under the popup
    for (const copy of stage.querySelectorAll('.lrs-copy, .lrm-copy')) {
      const c = copy.getBoundingClientRect()
      for (const other of stage.querySelectorAll('.ss-window, .lrs-label, .lrs-privacy, .lrm-label')) {
        if (meets(c, other.getBoundingClientRect())) say(`copy overlaps ${where(other)}`)
      }
    }
    // The cursor's tip must land on something it can act on
    const cursor = stage.querySelector('.ss-cursor')
    if (cursor) {
      const m = new DOMMatrixReadOnly(getComputedStyle(cursor).transform)
      const x = s.left + m.m41
      const y = s.top + m.m42
      const hit = [...stage.querySelectorAll('[data-target]')].some((t) => {
        const r = t.getBoundingClientRect()
        return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom
      })
      if (!hit) say(`cursor points at nothing (${Math.round(m.m41)}, ${Math.round(m.m42)})`)
    }
    const hot = stage.querySelector('[data-target="lrs-clicked"]')
    const popup = stage.querySelector('.lrs-popup')
    if (hot && popup && meets(hot.getBoundingClientRect(), popup.getBoundingClientRect())) say('the clicked link runs under the popup')
  }
  return out
}
