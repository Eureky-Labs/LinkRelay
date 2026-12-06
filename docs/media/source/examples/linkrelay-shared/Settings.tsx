import type { ReactNode } from 'react'
import { Pause, ShieldCheck } from 'lucide-react'
import { TILE } from './Popup'
import { useT } from './strings'

// LinkRelay's settings page (linkrelay/options.html), rebuilt as React parts
// in the stage's language. Put className="lr ..." on the Stage.

const NAV = ['nav.general', 'nav.routes', 'nav.windows', 'nav.access', 'nav.lists', 'nav.extras', 'nav.privacy'] as const

/** The page: bar with the mark and Pause all, the section nav, then the cards. */
export function SettingsPage({ current, children }: { current: (typeof NAV)[number]; children: ReactNode }) {
  const t = useT()
  return (
    <div className="lr-opt-page">
      <div className="lr-pagebar">
        <span className="lr-brand"><img src={TILE} alt="" /><span>{t('app.name')}</span></span>
        <span className="lr-btn"><Pause />{t('common.pauseAll')}</span>
      </div>
      <div className="lr-settings">
        <nav className="lr-nav">
          {NAV.map((key) => <span key={key} data-current={key === current || undefined}>{t(key)}</span>)}
        </nav>
        <div>{children}</div>
      </div>
    </div>
  )
}

function SiteList({ kind, entries }: { kind: 'block' | 'allow'; entries: string[] }) {
  const t = useT()
  return (
    <div>
      <h3>{kind === 'block' ? t('lists.block.heading') : t('lists.allow.heading')}</h3>
      <span className="lr-label">{t('lists.entry')}</span>
      <div className="lr-add-row">
        <span className="lr-input" />
        <span className="lr-btn">{kind === 'block' ? t('lists.block.add') : t('lists.allow.add')}</span>
      </div>
      <ul className="lr-opt-list">
        {entries.map((e) => (
          <li key={e}><code>{e}</code><span className="lr-btn lr-btn--text lr-btn--danger">{t('common.remove')}</span></li>
        ))}
      </ul>
    </div>
  )
}

/** The "Allowed and blocked sites" card (options.html #lists). */
export function SitesCard({ mode, blocked, allowed }: { mode: 'all' | 'allowlist'; blocked: string[]; allowed: string[] }) {
  const t = useT()
  return (
    <section className="lr-card">
      <div className="lr-card__head">
        <h2>{t('lists.heading')}</h2>
        <p>{t('lists.note')}</p>
      </div>
      <div className="lr-modes">
        <span className="lr-label">{t('lists.mode.legend')}</span>
        <span className="lr-check" data-on={mode === 'all' || undefined}><span className="lr-check__box" />{t('lists.mode.all')}</span>
        <span className="lr-check" data-on={mode === 'allowlist' || undefined}><span className="lr-check__box" />{t('lists.mode.allowlist')}</span>
      </div>
      <div className="lr-lists">
        <SiteList kind="block" entries={blocked} />
        <SiteList kind="allow" entries={allowed} />
      </div>
    </section>
  )
}

/** The "Privacy" card (options.html #privacy): green-checked facts. The shield
    beside the heading is the scene's, not the settings page's. */
export function PrivacyCard({ facts = ['privacy.local', 'privacy.reads', 'privacy.session'] }: { facts?: string[] }) {
  const t = useT()
  return (
    <section className="lr-card">
      <div className="lr-card__head lr-card__head--icon"><span className="lr-card__icon"><ShieldCheck /></span><h2>{t('privacy.heading')}</h2></div>
      <ul className="lr-facts">{facts.map((k) => <li key={k}>{t(k)}</li>)}</ul>
    </section>
  )
}
