import { X } from 'lucide-react'
import { Bar, Connector, Stage, Text, Window } from '../../kit'
import { STR, TILE, ToolbarIcon } from '../linkrelay-shared/Popup'
import { useCopy, useT } from '../linkrelay-shared/strings'
import './marquee.css'

// The Chrome Web Store marquee promo tile, 1400 × 560, English only (the
// store has one marquee for every language). The small tile's blue ground;
// the mark, name and headline on the left; on the right the overview's story
// at hero size: a link clicked in Window 1 arrives as Window 2's newest tab,
// both windows running off the bottom, Window 2 off the right edge too.
// Film with --select '#lrm-marquee .ss-fit' --width 1400.

const tab = (title: string) => (
  <span className="lrm-tab"><span className="lrm-tab__title">{title}</span><X className="lrm-tab__x" /></span>
)

export default function LinkRelayMarquee() {
  const t = useT()
  const copy = useCopy()
  const article = copy('page.toast')
  return (
    <div id="lrm-marquee">
      <Stage width={1400} height={560} className="lr lrm" cursor={{ at: { at: 'lrm-clicked', x: 0.6, y: 0.7 }, kind: 'hand', style: 'large' }}>
        {(_s, rect) => (
          <>
            <div className="lrm-copy">
              <div className="lrm-brand"><img src={TILE} alt="" /><span>{STR.app}</span></div>
              <div className="lrm-line">{t('welcome.h1')}</div>
            </div>

            <div className="lrm-label lrm-label--1" data-target="lrm-from"><span className="lrm-glyph">1</span>{STR.window(1)}</div>
            <Window className="lrm-w1" tabs={[tab(copy('page.reading')), tab(copy('page.notes'))]} url="northwind.blog/reading" urlShape="pill" nav toolbar={<span className="lrm-tools"><ToolbarIcon badge /></span>}>
              <div className="lrm-page">
                <Text className="lrm-page__title">{copy('page.reading')}</Text>
                {[copy('page.cats'), article, copy('page.plants')].map((title) => (
                  <div key={title} className="lrm-link" data-hot={title === article || undefined}>
                    <span className="lrm-link__title" data-target={title === article ? 'lrm-clicked' : undefined}>{title}</span>
                    <Bar w={84} h={6} r={3} tone={2} />
                  </div>
                ))}
                {[150, 124].map((w) => <div key={w} className="lrm-link"><span className="lrm-link__line"><Bar w={w} h={9} r={4.5} style={{ background: '#cfdcf7' }} /></span><Bar w={70} h={6} r={3} tone={2} /></div>)}
              </div>
            </Window>

            {rect('lrm-to').width > 0 && <Connector
              className="lrm-flow"
              from={{ x: rect('lrm-from').x + rect('lrm-from').width + 16, y: rect('lrm-from').y + rect('lrm-from').height / 2 }}
              to={{ x: rect('lrm-to').x - 14, y: rect('lrm-to').y + rect('lrm-to').height / 2 }}
              arrow
              dashed
              show
            />}

            <div className="lrm-label lrm-label--2" data-target="lrm-to"><span className="lrm-glyph" data-to>2</span>{STR.window(2)}</div>
            <Window className="lrm-w2" tabs={[tab(copy('page.plan')), tab(article)]} url="northwind.blog/butter-side-down" urlShape="pill" nav>
              <article className="lrm-article">
                <Bar w={80} h={7} r={3.5} tone={3} />
                <Text className="lrm-article__title" wrap>{article}</Text>
                {[100, 96, 99, 72, 98, 100, 88].map((w, i) => <Bar key={i} w={`${w}%`} h={7} r={3.5} tone={2} />)}
              </article>
            </Window>
          </>
        )}
      </Stage>
    </div>
  )
}
