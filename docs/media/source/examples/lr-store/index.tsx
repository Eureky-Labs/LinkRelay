import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { EllipsisVertical, Puzzle, X } from 'lucide-react'
import { Bar, Connector, Stage, Text, Window } from '../../kit'
import { Dest, Modes, MoreRow, Popup, RouteForm, Scope, StateCard, Summary, TOOLBAR_ICON, ToolbarIcon } from '../linkrelay-shared/Popup'
import { PrivacyCard, SettingsPage, SitesCard } from '../linkrelay-shared/Settings'
import { LangScope, useCopy, useStr, useT } from '../linkrelay-shared/strings'
import { sceneLang } from '../linkrelay-shared/lang.mjs'
import './store.css'

// Two Chrome Web Store screenshots, 1280 × 800 each, full bleed.
//
// 1. Overview: a reading list in Window 1 (the popup open under the toolbar
//    icon, On), a link clicked there, and the same article arrived as the
//    newest tab in Window 2. The two windows step down left to right, the way
//    the eye reads: click here, it opens there.
// 2. Setup: the popup's first screen as the hero, over the page it belongs
//    to, copy in the left column.
//
// Copy is the product's own, in the language of ?lang= (lib/locales:
// welcome.h1, welcome.lead, step3.title, step3.body); page text comes from
// linkrelay-shared/copy.json. Film one still with --select '#<stage id> .ss-fit'.

// Load the web font (Latin, accented Latin and Cyrillic) before any stage mounts. A stage resolves its cursor from
// the first layout; a title that wraps only once Inter is in (French) would
// otherwise leave the cursor above the link it clicks.
await Promise.all(['Aa', 'Āā', 'Аа'].map((sample) => document.fonts.load('600 16px Inter', sample)))

/** The first sentence of a product string (welcome.lead has two). */
const firstSentence = (s: string) => s.match(/^.+?(?:[.!?](?=\s|$)|[。！？])/u)?.[0] ?? s

/** A paragraph set one sentence per line block, so a short first sentence
    never breaks across lines and the next one starts fresh. */
function Sentences({ text }: { text: string }) {
  const parts = text.match(/[^.!?。！？]+(?:[.!?](?=\s|$)|[。！？])?\s*/gu) ?? [text]
  return <>{parts.map((p, i) => <span key={i} className="lrs-sentence">{p.trim()}</span>)}</>
}

/** One line that shrinks its font to fit its box, for languages that run long. */
function FitLine({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const fit = () => {
      const el = ref.current
      if (!el) return
      el.style.fontSize = ''
      if (el.scrollWidth > el.clientWidth) {
        const px = parseFloat(getComputedStyle(el).fontSize)
        el.style.fontSize = `${Math.floor(px * (el.clientWidth / el.scrollWidth) * 2) / 2}px`
      }
    }
    fit()
    // Measure again once the web font is in: a fallback face measures narrower
    document.fonts.ready.then(fit)
  })
  return <div ref={ref} className={className} style={{ whiteSpace: 'nowrap', minWidth: 0 }}>{children}</div>
}

/** A tab title with Chrome's close button at the tab's right end. */
const tab = (title: string) => (
  <span className="lrs-tab"><span className="lrs-tab__title">{title}</span><X className="lrs-tab__x" /></span>
)

/** The browser toolbar's right end: the LinkRelay button, the extensions puzzle, the menu. */
function Tools({ badge, open }: { badge: boolean; open: boolean }) {
  return (
    <span className="lrs-tools">
      <ToolbarIcon badge={badge} open={open} />
      <span className="lrs-tool"><Puzzle /></span>
      <span className="lrs-tool"><EllipsisVertical /></span>
    </span>
  )
}

/** The page links are clicked on: a reading list. `words` keeps real titles, else link-blue bars. */
function ReadingList({ words, children }: { words: boolean; children?: ReactNode }) {
  const copy = useCopy()
  const ARTICLE = copy('page.toast')
  const rows: { title?: string; w: number; meta: number }[] = [
    { title: copy('page.cats'), w: 180, meta: 92 },
    { title: ARTICLE, w: 168, meta: 74 },
    { title: copy('page.plants'), w: 150, meta: 86 },
    { w: 172, meta: 64 },
    { w: 136, meta: 80 },
    { w: 158, meta: 70 },
    { w: 120, meta: 88 },
  ]
  return (
    <div className="lrs-page">
      <div className="lrs-page__head">
        <Text className="lrs-page__title" wrap>{copy('page.reading')}</Text>
        <Bar w={132} h={7} r={3.5} tone={2} />
      </div>
      <div className="lrs-links">
        {rows.map((r, i) => (
          <div key={i} className="lrs-link" data-hot={(words && r.title === ARTICLE) || undefined}>
            {words && r.title ? (
              <span className="lrs-link__title" data-target={r.title === ARTICLE ? 'lrs-clicked' : undefined} data-cursor="hand">{r.title}</span>
            ) : (
              <span className="lrs-link__line"><Bar w={r.w} h={9} r={4.5} style={{ background: '#cfdcf7' }} /></span>
            )}
            <Bar w={r.meta} h={6} r={3} tone={2} />
          </div>
        ))}
      </div>
      {children}
    </div>
  )
}

function Overview() {
  const t = useT()
  const STR = useStr()
  const copy = useCopy()
  const ARTICLE = copy('page.toast')
  return (
    <Stage width={1280} height={800} className="lr lrs lrs-ov" cursor={{ at: { at: 'lrs-clicked', x: 0.62, y: 0.7 }, kind: 'hand', style: 'large' }}>
      {(_s, rect) => (
        <>
          <div className="lrs-copy">
            <FitLine className="lrs-h">{t('welcome.h1')}</FitLine>
            <FitLine className="lrs-sub">{firstSentence(t('welcome.lead'))}</FitLine>
          </div>

          {/* Window 1: where you click. Front, the popup open under its icon */}
          <div className="lrs-label lrs-label--1" data-target="lrs-from">
            <span className="lrs-label__glyph">1</span>
            <span>{STR.window(1)}</span>
          </div>
          <Window
            className="lrs-w1"
            tabs={[tab(copy('page.reading')), tab(copy('page.notes'))]}
            url="northwind.blog/reading"
            urlShape="pill"
            nav
            toolbar={<Tools badge open />}
          >
            <ReadingList words />
            <Popup className="lrs-popup lrs-popup--on">
              <StateCard tone="on" title={STR.onTitle(STR.window(2))} body={STR.onBody} />
              <Scope value={0} />
              <Summary dest={STR.window(2)} />
            </Popup>
          </Window>

          {/* From one window's name to the other's, through the ground above them */}
          {rect('lrs-to').width > 0 && <Connector
            className="lrs-flow"
            from={{ x: rect('lrs-from').x + rect('lrs-from').width + 16, y: rect('lrs-from').y + rect('lrs-from').height / 2 }}
            to={{ x: rect('lrs-to').x - 14, y: rect('lrs-to').y + rect('lrs-to').height / 2 }}
            arrow
            dashed
            show
          />}

          {/* Window 2: where it opens. The article is its newest tab, active */}
          <div className="lrs-label lrs-label--2" data-target="lrs-to">
            <span className="lrs-label__glyph" data-to>2</span>
            <span>{STR.window(2)}</span>
          </div>
          <Window
            className="lrs-w2"
            tabs={[tab(copy('page.plan')), tab(copy('page.calendar')), tab(ARTICLE)]}
            url={`northwind.blog/butter-side-down`}
            urlShape="pill"
            nav
            toolbar={<Tools badge={false} open={false} />}
          >
            <article className="lrs-article">
              <Bar w={88} h={7} r={3.5} tone={3} />
              <Text className="lrs-article__title" wrap>{ARTICLE}</Text>
              <div className="lrs-article__by">
                <Bar w={22} h={22} r={11} tone={2} />
                <Bar w={120} h={7} r={3.5} tone={2} />
              </div>
              <div className="lrs-article__body">
                {[100, 96, 99, 72].map((w, i) => <Bar key={i} w={`${w}%`} h={7} r={3.5} tone={2} />)}
              </div>
              <div className="lrs-article__body">
                {[98, 100, 88].map((w, i) => <Bar key={i} w={`${w}%`} h={7} r={3.5} tone={2} />)}
              </div>
              <div className="lrs-article__body">
                {[100, 94, 99, 97, 62].map((w, i) => <Bar key={i} w={`${w}%`} h={7} r={3.5} tone={2} />)}
              </div>
              <div className="lrs-article__body">
                {[96, 100, 91, 98].map((w, i) => <Bar key={i} w={`${w}%`} h={7} r={3.5} tone={2} />)}
              </div>
            </article>
          </Window>
        </>
      )}
    </Stage>
  )
}

function Setup() {
  const t = useT()
  const STR = useStr()
  const copy = useCopy()
  return (
    <Stage width={1280} height={800} className="lr lrs lrs-su" hover={['lr-start']} cursor={{ at: { at: 'lr-start', x: 0.8, y: 0.62 }, style: 'large' }}>
      {() => (
        <>
          <div className="lrs-copy lrs-copy--side">
            <div className="lrs-h">{t('step3.title')}</div>
            <div className="lrs-sub"><Sentences text={t('step3.body')} /></div>
          </div>
          {/* The window, chrome and all: inset top and right, off the bottom */}
          <div className="lrs-zoom">
            <Window
              className="lrs-w1 lrs-w1--su"
              tabs={[tab(copy('page.reading')), tab(copy('page.notes'))]}
              url="northwind.blog/reading"
              urlShape="pill"
              nav
              toolbar={<Tools badge={false} open />}
            >
              <ReadingList words={false} />
              <Popup className="lrs-popup lrs-popup--setup">
                <StateCard tone="off" title={STR.offTitle} body={STR.offBody} />
                <Scope value={0} />
                <RouteForm>
                  <Dest n={2} meta={`${STR.tabs(3)} · ${STR.lastUsed}`} selected />
                  <Dest n={3} meta={STR.tabs(5)} />
                </RouteForm>
              </Popup>
            </Window>
          </div>
        </>
      )}
    </Stage>
  )
}

/** 3. Whole window: the popup's form with the scope on Whole window, a named
    window and the Opening choices. Same frame as Setup, more tabs in the strip.
    All sites are allowed (the welcome page asks for that first), so the popup's
    "only on sites you have allowed" note is not shown. */
function WholeWindow() {
  const STR = useStr()
  const copy = useCopy()
  return (
    <Stage width={1280} height={800} className="lr lrs lrs-su lrs-sc" cursor={{ at: { at: 'lr-scope-window', x: 0.62, y: 0.66 }, style: 'large' }}>
      {() => (
        <>
          <div className="lrs-copy lrs-copy--side">
            <div className="lrs-h">{copy('shot3.h')}</div>
            <div className="lrs-sub"><Sentences text={copy('shot3.sub')} /></div>
          </div>
          <div className="lrs-zoom">
            <Window
              className="lrs-w1 lrs-w1--su"
              tabs={[tab(copy('page.reading')), tab(copy('page.notes')), tab(copy('page.plan')), tab(copy('page.calendar'))]}
              url="northwind.blog/reading"
              urlShape="pill"
              nav
              toolbar={<Tools badge={false} open />}
            >
              <ReadingList words={false} />
              <Popup className="lrs-popup lrs-popup--setup">
                <StateCard tone="off" title={STR.offTitle} body={STR.offBody} />
                <Scope value={1} />
                <RouteForm after={<><Modes value="new" /><MoreRow /></>}>
                  <Dest n={2} alias={copy('alias.research')} meta={`${STR.tabs(4)} · ${STR.lastUsed}`} selected />
                </RouteForm>
              </Popup>
            </Window>
          </div>
        </>
      )}
    </Stage>
  )
}

/** 4. Site lists: the settings page, scrolled to Allowed and blocked sites. */
function SiteLists() {
  const t = useT()
  const copy = useCopy()
  return (
    <Stage width={1280} height={800} className="lr lrs lrs-li">
      {() => (
        <>
          <div className="lrs-copy">
            <FitLine className="lrs-h">{copy('shot4.h')}</FitLine>
            <FitLine className="lrs-sub">{copy('shot4.sub')}</FitLine>
          </div>
          <Window
            className="lrs-wl"
            tabs={[tab(t('settings.docTitle'))]}
            url="chrome-extension://kflaicgnamhmgffflgcaepgmfcibkadj/options.html"
            urlShape="pill"
            nav
            toolbar={<Tools badge={false} open={false} />}
          >
            <SettingsPage current="nav.lists">
              <SitesCard mode="allowlist" blocked={['mail.example.com']} allowed={['northwind.blog']} />
            </SettingsPage>
          </Window>
        </>
      )}
    </Stage>
  )
}

/** Chrome's link menu: its own items as bars, LinkRelay's item real and hovered. */
function LinkMenu() {
  const t = useT()
  const bar = (w: number) => <span className="lrs-menu__item"><Bar w={w} h={7} r={3.5} tone={2} /></span>
  return (
    <div className="lrs-menu">
      {bar(128)}{bar(150)}{bar(176)}
      <span className="lrs-menu__sep" />
      {bar(112)}{bar(124)}
      <span className="lrs-menu__sep" />
      <span className="lrs-menu__item lrs-menu__item--lr" data-target="lrs-menu-item">
        <img src={TOOLBAR_ICON} alt="" />
        <span>{t('menu.openLink')}</span>
      </span>
      <span className="lrs-menu__sep" />
      {bar(84)}
    </div>
  )
}

/** 5. The right-click menu on a link, and the privacy facts beside it. */
function MenuPrivacy() {
  const copy = useCopy()
  return (
    <Stage width={1280} height={800} className="lr lrs lrs-mn" cursor={{ at: { at: 'lrs-menu-item', x: 0.5, y: 0.55 }, style: 'large' }}>
      {() => (
        <>
          <div className="lrs-copy">
            <FitLine className="lrs-h">{copy('shot5.h')}</FitLine>
            <FitLine className="lrs-sub">{copy('shot5.sub')}</FitLine>
          </div>
          <Window
            className="lrs-w1 lrs-w1--mn"
            tabs={[tab(copy('page.reading')), tab(copy('page.notes'))]}
            url="northwind.blog/reading"
            urlShape="pill"
            nav
            toolbar={<Tools badge open={false} />}
          >
            <ReadingList words>
              <LinkMenu />
            </ReadingList>
          </Window>
          <div className="lrs-privacy"><PrivacyCard /></div>
        </>
      )}
    </Stage>
  )
}

export default function LinkRelayStore() {
  const lang = sceneLang(location.search)
  return (
    <div className="lrs-set">
      <div id="lrs-overview"><LangScope lang={lang}><Overview /></LangScope></div>
      <div id="lrs-setup"><LangScope lang={lang}><Setup /></LangScope></div>
      <div id="lrs-scope"><LangScope lang={lang}><WholeWindow /></LangScope></div>
      <div id="lrs-lists"><LangScope lang={lang}><SiteLists /></LangScope></div>
      <div id="lrs-menu"><LangScope lang={lang}><MenuPrivacy /></LangScope></div>
    </div>
  )
}
