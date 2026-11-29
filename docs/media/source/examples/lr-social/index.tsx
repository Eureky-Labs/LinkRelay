import { Stage } from '../../kit'
import { Popup, Scope, StateCard, STR, Summary, TILE } from '../linkrelay-shared/Popup'
import './social.css'

const MAKER_LOGO = new URL('./eureky-labs-horizontal-white.svg', import.meta.url).href

// The GitHub social preview, 1280 × 640: the card a shared repository link
// shows. The promo tile's brand blue and grid, scaled up. The copy sits
// left, top-aligned with the popup, and the Eureky Labs logo (the maker,
// white on the blue) closes the column, bottom-aligned with it. The real
// popup, On, stands on the right at 1.133x so it fills the height between
// two 72px gutters. Every edge keeps the same 72px gutter.
// Strings: app.name, welcome.h1 and the popup (lib/locales/en.js).
// Film with --select '#lrsoc .ss-fit' and downscale to 1280 × 640.

export default function LinkRelaySocialPreview() {
  return (
    <div id="lrsoc">
      <Stage width={1280} height={640} className="lr lrsoc">
        {() => (
          <>
            <div className="lrsoc-copy">
              <img className="lrsoc-mark" src={TILE} alt="" />
              <div className="lrsoc-name">{STR.app}</div>
              <div className="lrsoc-line">Open links in another browser window</div>
              <div className="lrsoc-meta">Free and open source · Chrome and Edge</div>
            </div>
            <img className="lrsoc-maker" src={MAKER_LOGO} alt="Eureky Labs" />
            <div className="lrsoc-art">
              <Popup>
                <StateCard tone="on" title={STR.onTitle(STR.window(2))} body={STR.onBody} />
                <Scope value={0} />
                <Summary dest={STR.window(2)} />
              </Popup>
            </div>
          </>
        )}
      </Stage>
    </div>
  )
}
