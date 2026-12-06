import type { CSSProperties, ReactNode } from 'react'
import { Check, CircleHelp, Pause, Plus, Settings } from 'lucide-react'
import { useStr, useT } from './strings'
import './look.css'

// LinkRelay's real popup, rebuilt from linkrelay/popup.html and ui.css as
// composable parts. Every part is presentational: the scene's state drives
// it, and the kit's cursor marks hover/press through data-target.
// Put className="lr ..." on the Stage so look.css applies.

export const TILE = new URL('./assets/tile.svg', import.meta.url).href
export const TOOLBAR_ICON = new URL('./assets/toolbar-tile.svg', import.meta.url).href

/** English UI strings for the films; store shots use useStr() inside a LangScope. */
export { STR } from './strings'

/** The extension's toolbar button, with the green ON badge Chrome draws. */
export function ToolbarIcon({ badge = false, open = false, target = 'lr-icon', style }: { badge?: boolean; open?: boolean; target?: string; style?: CSSProperties }) {
  return (
    <span className="lr-tbicon" data-target={target} data-cursor="pointer" data-open={open || undefined} style={style}>
      <img src={TOOLBAR_ICON} alt="" />
      <span className="lr-tbicon__badge" data-show={badge}>ON</span>
    </span>
  )
}

/** The popup surface: header, content, footer. 360px wide like the real one. */
export function Popup({ children, className, style, paused = false }: { children: ReactNode; className?: string; style?: CSSProperties; paused?: boolean }) {
  const STR = useStr()
  return (
    <div className={`lr-popup${className ? ` ${className}` : ''}`} style={style}>
      <div className="lr-top">
        <span className="lr-brand"><img src={TILE} alt="" /><span>{STR.app}</span></span>
        <span className="lr-btn" data-target="lr-pause" aria-pressed={paused}><Pause />{STR.pauseAll}</span>
      </div>
      <div className="lr-main">{children}</div>
      <div className="lr-foot">
        <span className="lr-foot__links">
          <span className="lr-link"><Settings />{STR.settings}</span>
          <span className="lr-link"><CircleHelp />{STR.guide}</span>
        </span>
        <span className="lr-kbd">⌥⇧L</span>
      </div>
    </div>
  )
}

/** The one-sentence status card. tone "on" grows the green check. */
export function StateCard({ tone, title, body }: { tone: 'off' | 'on'; title: ReactNode; body: ReactNode }) {
  return (
    <div className="lr-state">
      <span className="lr-dot" data-tone={tone}><Check /></span>
      <div>
        <p className="lr-state__title">{title}</p>
        <p className="lr-state__body">{body}</p>
      </div>
    </div>
  )
}

/** "This tab / Whole window"; value 0 or 1, the pill slides. */
export function Scope({ value = 0 }: { value?: 0 | 1 }) {
  const STR = useStr()
  return (
    <div className="lr-seg" data-value={value}>
      <span data-on={value === 0 || undefined} data-target="lr-scope-tab" data-cursor="pointer">{STR.scopeTab}</span>
      <span data-on={value === 1 || undefined} data-target="lr-scope-window" data-cursor="pointer">{STR.scopeWindow}</span>
    </div>
  )
}

/** One destination window card. data-target is `lr-dest-<n>`. */
export function Dest({ n, alias, meta, selected = false }: { n: number; alias?: string; meta: string; selected?: boolean }) {
  const STR = useStr()
  return (
    <div className="lr-dest" data-selected={selected || undefined} data-target={`lr-dest-${n}`} data-cursor="pointer">
      <span className="lr-dest__glyph">{n}</span>
      <span>
        <span className="lr-dest__name">{alias ? STR.withAlias(STR.window(n), alias) : STR.window(n)}</span>
        <span className="lr-dest__meta">{meta}</span>
      </span>
      <span className="lr-dest__tick"><Check /></span>
    </div>
  )
}

export function NewWindowDest() {
  const STR = useStr()
  return (
    <div className="lr-dest lr-dest--new">
      <span className="lr-dest__glyph"><Plus /></span>
      <span>{STR.newWindow}</span>
    </div>
  )
}

/** The route form: legend, destination cards, New window, the primary button. */
export function RouteForm({ children, start, newWindow = true, after }: { children: ReactNode; start?: ReactNode; newWindow?: boolean; after?: ReactNode }) {
  const STR = useStr()
  return (
    <div className="lr-panel">
      <span className="lr-label">{STR.destLegend}</span>
      <div className="lr-dests">{children}</div>
      {newWindow && <NewWindowDest />}
      {after}
      <span className="lr-btn lr-btn--primary" data-target="lr-start" data-cursor="pointer">{start ?? STR.start}</span>
    </div>
  )
}

/** The summary panel shown once a route exists. */
export function Summary({ dest, how }: { dest: ReactNode; how?: ReactNode }) {
  const STR = useStr()
  return (
    <div className="lr-panel">
      <div className="lr-panel__head">
        <span className="lr-label">{STR.summaryTo}</span>
        <span className="lr-chip">{STR.on}</span>
      </div>
      <div>
        <p className="lr-summary__dest">{dest}</p>
        <p className="lr-summary__how">{how ?? STR.howNewTab}</p>
      </div>
      <div className="lr-row">
        <span className="lr-btn">{STR.turnOff}</span>
        <span className="lr-btn">{STR.change}</span>
        <span className="lr-grow" />
        <span className="lr-btn lr-btn--text lr-btn--danger">{STR.remove}</span>
      </div>
    </div>
  )
}

/** "Opening": a new tab for each link, or one tab reused (popup.html fieldset.modes). */
export function Modes({ value = 'new' }: { value?: 'new' | 'reuse' }) {
  const t = useT()
  return (
    <div className="lr-modes">
      <span className="lr-label">{t('mode.legend')}</span>
      <span className="lr-check" data-on={value === 'new' || undefined}><span className="lr-check__box" />{t('mode.newTab')}</span>
      <span className="lr-check" data-on={value === 'reuse' || undefined}><span className="lr-check__box" />{t('mode.reuse')}</span>
    </div>
  )
}

/** The collapsed "Options" row; its summary is popup.js howText() without the mode. */
export function MoreRow() {
  const t = useT()
  return (
    <div className="lr-more">
      <span className="lr-more__label">{t('more.summary')}</span>
      <span className="lr-more__summary">{t('how.activate')}</span>
    </div>
  )
}
