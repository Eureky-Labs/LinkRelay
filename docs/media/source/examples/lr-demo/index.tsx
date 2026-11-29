import type { ReactNode } from 'react'
import { EllipsisVertical, Puzzle, X } from 'lucide-react'
import { Bar, Fly, Popover, Roll, Stage, States, Swap, Window, clock, type Act, type Point, type Rect } from '../../kit'
import { Dest, Popup, RouteForm, Scope, StateCard, STR, Summary, ToolbarIcon } from '../linkrelay-shared/Popup'
import './demo.css'

/*
 * LinkRelay, the core flow, as a 16:9 promo loop (README + clip).
 *
 * Plan
 * - Medium: an animated loop, exported as video. Stage 960 x 540, light,
 *   LinkRelay's look on its own graph-paper ground, square corners.
 * - Layout: two Chrome windows on a desktop, both running off the bottom.
 *   Window 1 (front, the hero) is where you read; Window 2 (behind, to the
 *   right) is where links go. The whole desktop is drawn at 0.72 so the real
 *   360 px popup fits under its toolbar button with a gutter to spare.
 * - Focal object: the LinkRelay popup, then the link, then Window 2's new tab.
 * - Beats: 1 click the toolbar icon, the popup opens Off; 2 confirm Window 2
 *   and press Start sending links: the card turns On, the icon gets its ON
 *   badge; 3 click the page, the popup closes; 4 click a link: the page stays,
 *   the link lifts off as a tab and flies into Window 2's tab strip, which
 *   opens it as the active tab with the article; payoff holds.
 * - Reset: the cursor closes the new tab (seen cause); the ON badge leaves a
 *   beat later in the same reverse stagger; the popup's state resets hidden.
 * - Real words: the popup's strings, the link title (= the new tab's title and
 *   the article heading), the link's site; everything else is filler.
 */

const K = 0.72 // desktop scale: world px -> stage px
const WORLD = { w: 960 / K, h: 540 / K }
const LOOP = 14000

const TITLE = 'How tide tables are made'
const SITE = 'northwind.blog'
/** Filler links: the link color, faded, as the store screenshot draws them */
const LINK_BAR = 'color-mix(in oklab, var(--lr-accent) 24%, #fff)'

/** The tab geometry, in em of the tab's own 12.5px type, so the flyer
 *  (drawn at the link's 16px) lands exactly as a tab. */
const TAB = { w: 148, h: 30, font: 12.5 }
const CHIP_FONT = 16
const CHIP_LEAD = 2.32 // padding + favicon + gap, in em, before the title

type S = {
  popup: boolean
  on: boolean
  badge: boolean
  slot: boolean
  landed: boolean
  fly: { from: Rect; to: Rect; go: boolean } | null
}

const initial: S = { popup: false, on: false, badge: false, slot: false, landed: false, fly: null }
const POSTER: S = { ...initial, on: true, badge: true, slot: true, landed: true }

const w = (p: Point): Point => ({ x: p.x * K, y: p.y * K })
const REST = w({ x: 600, y: 176 })
const PAGE_CLICK = w({ x: 684, y: 432 })
const ASIDE = w({ x: 640, y: 352 })

async function script(a: Act<S>) {
  const t0 = clock.now()
  await a.wait(600)

  // 1. The toolbar button opens the popup, Off for this tab
  await a.move({ at: 'lr-icon', x: 0.5, y: 0.62 }, { duration: 450 })
  await a.wait(120)
  await a.click()
  a.mark('open')
  await a.set({ popup: true })
  await a.wait(1000)

  // 2. Window 2 (last used) is the pick; confirm it, then start
  await a.move({ at: 'lr-dest-2', x: 0.66, y: 0.56 }, { duration: 520 })
  await a.wait(160)
  await a.click()
  await a.wait(220)
  await a.move({ at: 'lr-start', x: 0.8, y: 0.58 }, { duration: 420 })
  await a.wait(140)
  await a.click()
  a.mark('on')
  await a.set({ on: true, badge: true })
  await a.wait(1400)

  // 3. A click back on the page closes the popup; the badge stays
  await a.move(PAGE_CLICK, { duration: 520 })
  await a.wait(80)
  await a.click()
  await a.set({ popup: false })
  await a.wait(350)

  // 4. Click a link: the page stays, the link goes to Window 2 as a new tab
  a.mark('link')
  await a.move({ at: 'link', x: 0.9, y: 0.66 }, { duration: 650 })
  await a.wait(280)
  await a.click()
  const title = a.rect('link')
  const slot = a.rect('w2-newtab')
  const em = CHIP_FONT
  const from: Rect = {
    x: title.x / K - CHIP_LEAD * em,
    y: (title.y + title.height / 2) / K - (TAB.h / TAB.font / 2) * em,
    width: (TAB.w / TAB.font) * em,
    height: (TAB.h / TAB.font) * em,
  }
  const to: Rect = { x: slot.x / K, y: slot.y / K, width: TAB.w, height: TAB.h }
  await a.set({ fly: { from, to, go: false } })
  await a.wait(40)
  await a.set((s) => ({ slot: true, fly: s.fly && { ...s.fly, go: true } }))
  await a.wait(900)
  // Landed: the real tab takes over in the frame the flyer goes
  a.mark('land')
  await a.set({ fly: null, landed: true })
  await a.wait(250)
  await a.move(ASIDE, { duration: 500 })

  // Payoff holds
  await a.wait(1600)

  // Reset with a cause: close the new tab; the badge leaves a beat later
  a.mark('reset')
  await a.move({ at: 'w2-close', x: 0.5, y: 0.5 }, { duration: 900 })
  await a.wait(150)
  await a.click()
  await a.set({ landed: false, slot: false })
  await a.wait(80)
  await a.set({ badge: false })
  await a.wait(420)
  await a.snap({ on: false })
  await a.move(REST, { duration: 750 })
  const left = LOOP - (clock.now() - t0)
  if (left > 0) await a.wait(left)
  else console.warn(`[lr-demo] the script runs ${Math.round(-left)}ms past LOOP`)
}

function Tab({ label, start = false, isNew = false, close }: { label: ReactNode; start?: boolean; isNew?: boolean; close?: string }) {
  return (
    <span className={`lr-tab${isNew ? ' lr-tab--new' : ''}${start ? ' lr-tab--start' : ''}`} data-target={isNew ? 'w2-newtab' : undefined}>
      <span className="lr-tab__fav" />
      <span className="lr-tab__label">{label}</span>
      <span className="lr-tab__x" data-target={close} data-cursor={close ? 'pointer' : undefined}>
        <X />
      </span>
    </span>
  )
}

function Tools({ badge = false, open = false, target }: { badge?: boolean; open?: boolean; target: string }) {
  return (
    <span className="lr-tools">
      <ToolbarIcon badge={badge} open={open} target={target} />
      <span className="lr-tool">
        <Puzzle />
      </span>
      <span className="lr-tool">
        <EllipsisVertical />
      </span>
    </span>
  )
}

// Three real links (the middle one is clicked), then filler rows off the crop
const ROWS: { title?: string; t?: number; m: number }[] = [
  { title: 'A field guide to city birds', m: 96 },
  { title: TITLE, m: 84 },
  { title: 'Why old bridges hum', m: 90 },
  { t: 236, m: 104 },
  { t: 178, m: 86 },
  { t: 212, m: 100 },
  { t: 194, m: 92 },
]

function ReadingList() {
  return (
    <div className="lr-page lr-page--list">
      <div className="lr-list-head">
        <div className="lr-list-title">Saturday reading</div>
        <span className="lr-line lr-line--meta">
          <Bar w={118} h={7} tone={3} />
        </span>
      </div>
      <div className="lr-list">
        {ROWS.map((r, i) => (
          <div key={i} className="lr-item">
            {r.title ? (
              <span className="lr-item__title" data-target={i === 1 ? 'link' : undefined} data-cursor="hand">
                {r.title}
              </span>
            ) : (
              <span className="lr-line lr-line--title">
                <Bar w={r.t!} h={9} r={3} style={{ background: LINK_BAR }} />
              </span>
            )}
            <span className="lr-line lr-line--meta">
              <Bar w={r.m} h={7} tone={2} />
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

const PARA = [96, 100, 92, 98, 64]
const PARA2 = [100, 94, 97, 58]
// The article's own paragraphs, so the page swap never reads as one page shifting
const ART = [98, 91, 100, 87, 72]
const ART2 = [93, 100, 89, 66]

function Doc() {
  return (
    <div className="lr-col">
      <Bar w={92} h={7} tone={3} />
      <div className="lr-art__title">Trip plan</div>
      <div className="lr-art__by">
        <Bar w={150} h={7} tone={3} />
      </div>
      <div className="lr-para">
        {PARA.map((p, i) => (
          <Bar key={i} w={`${p}%`} h={7} tone={2} />
        ))}
      </div>
      <div className="lr-para">
        {PARA2.map((p, i) => (
          <Bar key={i} w={`${p}%`} h={7} tone={2} />
        ))}
      </div>
      <Bar w={210} h={11} r={3} tone={4} style={{ marginTop: 30 }} />
      <div className="lr-para" style={{ marginTop: 16 }}>
        {PARA.map((p, i) => (
          <Bar key={i} w={`${p}%`} h={7} tone={2} />
        ))}
      </div>
      <div className="lr-para">
        {PARA2.map((p, i) => (
          <Bar key={i} w={`${p}%`} h={7} tone={2} />
        ))}
      </div>
    </div>
  )
}

function Article() {
  return (
    <div className="lr-col">
      <Bar w={84} h={7} tone={3} />
      <div className="lr-art__title">{TITLE}</div>
      <div className="lr-art__by">
        <span className="lr-art__avatar" />
        <Bar w={120} h={7} tone={3} />
      </div>
      <div className="lr-para">
        {ART.map((p, i) => (
          <Bar key={i} w={`${p}%`} h={7} tone={2} />
        ))}
      </div>
      <div className="lr-para">
        {ART2.map((p, i) => (
          <Bar key={i} w={`${p}%`} h={7} tone={2} />
        ))}
      </div>
      <div className="lr-para">
        {ART.map((p, i) => (
          <Bar key={i} w={`${p}%`} h={7} tone={2} />
        ))}
      </div>
      <div className="lr-para">
        {ART2.map((p, i) => (
          <Bar key={i} w={`${p}%`} h={7} tone={2} />
        ))}
      </div>
    </div>
  )
}

function Chip() {
  return (
    <span className="lr-chip-fly" style={{ fontSize: CHIP_FONT }}>
      <span className="lr-tab__fav" />
      <span className="lr-tab__label">{TITLE}</span>
      <span className="lr-tab__x">
        <X />
      </span>
    </span>
  )
}

export default function LinkRelayDemo() {
  return (
    <Stage width={960} height={540} initial={initial} poster={POSTER} script={script} cursor={{ at: REST }} className="lr lr-demo">
      {(s, rect) => {
        const icon = rect('lr-icon')
        const popRight = (icon.x + icon.width) / K
        const popTop = (icon.y + icon.height) / K + 7
        const hForm = rect('lr-formbox').height / K || 307
        const hSum = rect('lr-sumbox').height / K || 163
        return (
          <>
            <div className="lr-canvas lr-ground" />
            <div className="lr-world" style={{ width: WORLD.w, height: WORLD.h, transform: `scale(${K})` }}>
              <Window
                className="lr-win lr-w2"
                url={<Swap id={s.landed ? 1 : 0}>{s.landed ? `${SITE}/tide-tables` : 'northwind.app/trip-plan'}</Swap>}
                urlShape="pill"
                nav
                tabs={[
                  <Tab key="a" label="Project plan" />,
                  <Tab key="b" label="Calendar" />,
                  <Tab key="c" label="Trip plan" start />,
                  <Tab key="n" label={TITLE} isNew close="w2-close" />,
                ]}
                toolbar={<Tools target="lr-icon-2" />}
                data-slot={s.slot || undefined}
                data-landed={s.landed || undefined}
              >
                <div className="lr-page lr-page--w2" data-show={!s.landed || undefined}>
                  <Doc />
                </div>
                <div className="lr-page lr-page--w2" data-show={s.landed || undefined}>
                  <Article />
                </div>
              </Window>

              <Window
                className="lr-win lr-w1"
                url={`${SITE}/reading`}
                urlShape="pill"
                nav
                tabs={[<Tab key="a" label="Saturday reading" />, <Tab key="b" label="Project notes" />]}
                toolbar={<Tools badge={s.badge} open={s.popup} target="lr-icon" />}
              >
                <ReadingList />
              </Window>

              <Popover show={s.popup} origin="top right" className="lr-pop" style={{ left: popRight - 360, top: popTop }}>
                <Popup>
                  <StateCard
                    tone={s.on ? 'on' : 'off'}
                    title={<Roll>{s.on ? STR.onTitle(STR.window(2)) : STR.offTitle}</Roll>}
                    body={<States value={s.on ? 'on' : 'off'} align="start" style={{ display: 'grid' }} states={{ off: STR.offBody, on: STR.onBody }} />}
                  />
                  <Scope value={0} />
                  {/* Start turns the route form into the summary: the form fades,
                      the panel eases to the summary's height, the summary fades in */}
                  <div className="lr-morph" data-on={s.on || undefined} style={{ height: s.on ? hSum : hForm }}>
                    <div className="lr-panelbox lr-morph__form" data-target="lr-formbox">
                      <RouteForm>
                        <Dest n={2} meta={`${STR.tabs(3)} · ${STR.lastUsed}`} selected />
                        <Dest n={3} meta={STR.tabs(5)} />
                      </RouteForm>
                    </div>
                    <div className="lr-panelbox lr-morph__sum" data-target="lr-sumbox">
                      <Summary dest={STR.window(2)} />
                    </div>
                  </div>
                </Popup>
              </Popover>

              {s.fly && (
                <Fly from={s.fly.from} to={s.fly.to} go={s.fly.go} duration={900} className="lr-fly">
                  <Chip />
                </Fly>
              )}
            </div>
          </>
        )
      }}
    </Stage>
  )
}
