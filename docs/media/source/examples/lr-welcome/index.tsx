import type { ReactNode } from 'react'
import { X } from 'lucide-react'
import { Bar, Fly, Stage, Window, type Act, type Rect } from '../../kit'
import { ToolbarIcon } from '../linkrelay-shared/Popup'
import './welcome.css'

// LinkRelay's welcome-page hero, shipped as a looping video in place of the
// static `.duo` mock (welcome.html). What the system does, with a cursor:
//
//   Where:   the right column of the welcome hero, ~532 px wide, beside
//            "Open links in another browser window". A video is an opaque
//            rectangle the page rounds to 28 px, so the ground is a colored
//            stage that keeps the old plate's gradient, not the page's grid.
//   Focal:   Window 2's tab strip, where the new tab lands.
//   Action:  the cursor clicks a link in Window 1 (front, focused, the
//            toolbar icon wears the ON badge). The link lifts off as a tab
//            and flies into Window 2, which shows the article. Window 1
//            never moves. A second link does the same.
//   Payoff:  Window 2 holds both new tabs, on the second article; Window 1
//            is exactly as it was.
//   Reset:   the two new tabs close (last first) and Window 2 is back on
//            its own page: the exit around an anchor.
//   Out:     no popup, no window labels, no logo; filler bars everywhere
//            the story doesn't touch.
//
// Window 2 stays behind with grey lights: by default LinkRelay opens the tab
// without focusing the other window (focusTargetWindow: false), so the tab is
// what arrives, not the window.

const W = 520
const H = 420
const TAB_W = 104
const TAB_GAP = 2
const FLY = 900
// Window 2's strip, from the kit's fixed chrome: the lights' inset (14.5) and
// width (39), their 14px margin and the strip's 2px gap put the first tab
// 69.5px in; tabs are 30
// tall at the foot of the 38px strip
const STRIP_X = 69.5
const TAB_Y = 8
const TAB_H = 30
// The link's type over the tab's: the flyer starts at the link's size, its
// title exactly over the link's words, and shrinks to the tab on the way
const K = 13.5 / 11
// Where a tab's title starts: its padding, the favicon and the gap
const LABEL_X = 8 + 10 + 6

type Article = { title: string; path: string }
const ARTICLES: Article[] = [
  { title: 'Tide pools', path: 'tide-pools' },
  { title: 'Sea glass', path: 'sea-glass' },
]

type S = {
  /** The new tabs' slots in Window 2 */
  open: [boolean, boolean]
  /** Whether each new tab shows its favicon and title (after the flyer lands) */
  landed: [boolean, boolean]
  /** Window 2's active tab: 0 its own page, 1 and 2 the new ones */
  active: 0 | 1 | 2
  fly: null | { i: 0 | 1; from: Rect; to: Rect; go: boolean }
}

const START: S = { open: [false, false], landed: [false, false], active: 0, fly: null }
const POSTER: S = { open: [true, true], landed: [true, true], active: 2, fly: null }

const REST = { x: 286, y: 300 }
const pair = (p: [boolean, boolean], i: number, v: boolean): [boolean, boolean] => (i === 0 ? [v, p[1]] : [p[0], v])

async function relay(a: Act<S>, i: 0 | 1) {
  await a.move({ at: `link-${i}`, x: 0.86, y: 0.7 }, { duration: 620 })
  await a.wait(200)
  await a.click()
  // The link lifts off as the tab it will become: the tab's shape at the
  // link's size, its title exactly over the link's words
  const link = a.rect(`link-${i}`)
  const w2 = a.rect('w2', { layout: true })
  const from = { x: link.x - LABEL_X * K, y: link.y + link.height / 2 - (TAB_H * K) / 2, width: TAB_W * K, height: TAB_H * K }
  const to = { x: w2.x + STRIP_X + (i + 1) * (TAB_W + TAB_GAP), y: w2.y + TAB_Y, width: TAB_W, height: TAB_H }
  await a.set({ fly: { i, from, to, go: false } })
  await a.wait(180)
  // Off it goes; the slot opens in Window 2's strip while it travels
  await a.set((s) => ({ fly: { ...s.fly!, go: true }, open: pair(s.open, i, true) }))
  await a.wait(FLY - 200)
  a.mark(`arrive-${i}`)
  // Under the arriving flyer the slot becomes the active tab and the page turns
  await a.set({ active: (i + 1) as 1 | 2 })
  await a.wait(200 - 67)
  await a.set((s) => ({ fly: null, landed: pair(s.landed, i, true) }))
}

async function script(a: Act<S>) {
  await a.wait(700)
  a.mark('first')
  await relay(a, 0)
  // Off the words, onto the empty end of the row, near the next link
  await a.move({ x: 262, y: 352 }, { duration: 480 })
  await a.wait(1100)
  a.mark('second')
  await relay(a, 1)
  await a.move(REST, { duration: 560 })
  a.mark('payoff')
  await a.wait(2300)
  // Reset: the new tabs close right to left, and Window 2 shows the tab left
  // of each one that closes, as Chrome does, until it is back on its own page
  a.mark('reset')
  await a.set({ active: 1, open: [true, false], landed: [true, false] })
  await a.wait(380)
  await a.set({ active: 0, open: [false, false], landed: [false, false] })
  await a.wait(500)
}

function Source() {
  return (
    <Window
      className="lrw-w1"
      tabs={[<TabLabel key="0">Field Notes</TabLabel>]}
      url="fieldnotes.blog"
      urlShape="pill"
      toolbar={<ToolbarIcon badge />}
      body={{ className: 'lrw-page' }}
    >
      <div className="lrw-front">
        <div className="lrw-kicker">This week</div>
        {ARTICLES.map((art, i) => (
          <div key={art.path} className="lrw-story">
            <span className="lrw-thumb" data-i={i} />
            <span className="lrw-story__text">
              <span className="lrw-link" data-target={`link-${i}`} data-cursor="hand">
                {art.title}
              </span>
              <Bar w={i ? 64 : 82} h={5} tone={2} />
            </span>
          </div>
        ))}
      </div>
    </Window>
  )
}

/** A tab's title and its close button, as Chrome draws them */
function TabLabel({ children }: { children: ReactNode }) {
  return (
    <>
      <span className="lrw-tab__title">{children}</span>
      <X className="lrw-tab__x" size={10} strokeWidth={2.2} aria-hidden />
    </>
  )
}

function Destination({ s }: { s: S }) {
  const art = s.active === 0 ? null : ARTICLES[s.active - 1]
  const url = art ? `fieldnotes.blog/${art.path}` : 'plans.page/weekend'
  return (
    <Window
      className="lrw-w2"
      data-target="w2"
      lights="grey"
      urlShape="pill"
      tabs={[
        <TabLabel key="0">Weekend plans</TabLabel>,
        <TabLabel key="1">{ARTICLES[0].title}</TabLabel>,
        <TabLabel key="2">{ARTICLES[1].title}</TabLabel>,
      ]}
      url={<span>{url}</span>}
      body={{ className: 'lrw-page' }}
      data-active={s.active}
      data-t1={s.open[0] ? 'open' : 'closed'}
      data-t2={s.open[1] ? 'open' : 'closed'}
      data-l1={s.landed[0] || undefined}
      data-l2={s.landed[1] || undefined}
    >
      {/* Window 2's own page: a plan someone is writing */}
      <div className="lrw-doc" data-on={s.active === 0 || undefined}>
        <div className="lrw-article__title">Weekend plans</div>
        <div className="lrw-byline">
          <Bar w={56} h={5} tone={3} />
          <Bar w={36} h={5} tone={2} />
        </div>
        <div className="lrw-lines lrw-lines--doc">
          {[260, 228, 244, 120].map((w, i) => <Bar key={i} w={w} h={6} tone={2} />)}
        </div>
        <div className="lrw-lines">
          {[236, 252, 210, 248, 96].map((w, i) => <Bar key={i} w={w} h={6} tone={2} />)}
        </div>
        <div className="lrw-lines">
          {[240, 228, 254, 200].map((w, i) => <Bar key={i} w={w} h={6} tone={2} />)}
        </div>
      </div>
      {ARTICLES.map((a, i) => (
        <article key={a.path} className="lrw-article" data-on={s.active === i + 1 || undefined}>
          <div className="lrw-article__title">{a.title}</div>
          <div className="lrw-byline">
            <Bar w={72} h={5} tone={3} />
            <Bar w={40} h={5} tone={2} />
          </div>
          <div className="lrw-hero" data-i={i} />
          <div className="lrw-lines">
            {(i ? [250, 236, 262, 180, 244, 258, 226] : [262, 240, 254, 150, 248, 230, 260]).map((w, k) => <Bar key={k} w={w} h={6} tone={2} />)}
          </div>
        </article>
      ))}
    </Window>
  )
}

export default function LinkRelayWelcome() {
  return (
    <Stage<S>
      width={W}
      height={H}
      initial={START}
      poster={POSTER}
      script={script}
      cursor={{ at: REST }}
      className="lr lr-welcome"
    >
      {(s) => (
        <>
          <Destination s={s} />
          <Source />
          {s.fly && (
            <Fly from={s.fly.from} to={s.fly.to} go={s.fly.go} held duration={FLY}>
              <span className="lrw-chip-box">
                <span className="lrw-chip" style={{ transform: `scale(${K})` }}>
                  <span className="lrw-chip__favicon" />
                  <span className="lrw-chip__label">
                    <TabLabel>{ARTICLES[s.fly.i].title}</TabLabel>
                  </span>
                </span>
              </span>
            </Fly>
          )}
        </>
      )}
    </Stage>
  )
}
