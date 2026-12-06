import { createContext, createElement, useContext, type ReactNode } from 'react'
// Copied in from linkrelay/lib at render time (see docs/media/source/README.md)
import { createTranslator } from './lib/i18n.js'
import copy from './copy.json'

// A scene's strings. UI text comes from the product's own translator, so a
// screenshot shows exactly what LinkRelay shows in that language. Everything
// else on the stage (page titles, headlines) comes from copy.json.
// Wrap a stage in <LangScope lang=...>; without it the parts stay English.

export type T = ((key: string, params?: Record<string, string | number>) => string) & {
  count: (key: string, n: number, params?: Record<string, string | number>) => string
  locale: string
}

export type Str = {
  app: string
  pauseAll: string
  offTitle: string
  offBody: string
  onTitle: (w: string) => string
  onBody: string
  scopeTab: string
  scopeWindow: string
  destLegend: string
  newWindow: string
  start: string
  summaryTo: string
  on: string
  howNewTab: string
  turnOff: string
  change: string
  remove: string
  settings: string
  guide: string
  window: (n: number) => string
  withAlias: (label: string, alias: string) => string
  tabs: (n: number) => string
  lastUsed: string
}

/** English UI strings, verbatim from linkrelay/lib/locales/en.js. The films use these. */
export const STR: Str = {
  app: 'LinkRelay',
  pauseAll: 'Pause all',
  offTitle: 'Off for this tab',
  offBody: 'Pick a window below, then press Start sending links.',
  onTitle: (w: string) => `On: links go to ${w}`,
  onBody: 'Click a link on this page and it opens there.',
  scopeTab: 'This tab',
  scopeWindow: 'Whole window',
  destLegend: 'Open them in',
  newWindow: 'New window',
  start: 'Start sending links',
  summaryTo: 'Links open in',
  on: 'On',
  howNewTab: 'New tab for each link, switches to it',
  turnOff: 'Turn off',
  change: 'Change',
  remove: 'Remove',
  settings: 'Settings',
  guide: 'How it works',
  window: (n: number) => `Window ${n}`,
  withAlias: (label: string, alias: string) => `${label} “${alias}”`,
  tabs: (n: number) => (n === 1 ? '1 tab' : `${n} tabs`),
  lastUsed: 'last used',
}

/** The popup's strings in one language, through the product's translator. */
export function makeStr(t: T): Str {
  return {
    app: t('app.name'),
    pauseAll: t('common.pauseAll'),
    offTitle: t('state.noRoute.title'),
    offBody: t('state.noRoute.body'),
    onTitle: (w: string) => t('state.ok.title', { window: w }),
    onBody: t('state.ok.body'),
    scopeTab: t('scope.tab'),
    scopeWindow: t('scope.window'),
    destLegend: t('dest.legend'),
    newWindow: t('dest.newWindow'),
    start: t('form.start'),
    summaryTo: t('summary.to'),
    on: t('summary.on'),
    // popup.js joins the parts of this line with " · "
    howNewTab: [t('how.newTab'), t('how.activate')].join(' · '),
    turnOff: t('route.turnOff'),
    change: t('route.change'),
    remove: t('route.remove'),
    settings: t('footer.settings'),
    guide: t('footer.guide'),
    window: (n: number) => t('window.label', { n }),
    withAlias: (label: string, alias: string) => t('window.withAlias', { label, alias }),
    tabs: (n: number) => t.count('tabs', n),
    lastUsed: t('dest.lastUsed'),
  }
}

type Scope = { lang: string; t: T; str: Str; copy: (key: string) => string }

const COPY = copy as Record<string, Record<string, string>>
const english: Scope = { lang: 'en', t: createTranslator('en') as T, str: STR, copy: (k) => COPY[k]?.en ?? k }
const Ctx = createContext<Scope>(english)

/** Render children in one language; sets lang= so CJK text picks the right glyphs. */
export function LangScope({ lang, children }: { lang: string; children: ReactNode }) {
  const t = createTranslator(lang) as T
  const value: Scope = { lang, t, str: makeStr(t), copy: (k) => COPY[k]?.[lang] ?? COPY[k]?.en ?? k }
  return createElement(Ctx.Provider, { value }, createElement('div', { lang, style: { display: 'contents' } }, children))
}

export const useT = () => useContext(Ctx).t
export const useStr = () => useContext(Ctx).str
export const useCopy = () => useContext(Ctx).copy
export const useLang = () => useContext(Ctx).lang
