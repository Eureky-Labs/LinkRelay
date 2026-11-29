import { Stage } from '../../kit'
import { StateCard, STR, TILE } from '../linkrelay-shared/Popup'
import './tile.css'

// The Chrome Web Store small promo tile, 440 × 280, full bleed on the brand
// blue (the tile mark's gradient). Opposite corners: the popup's On state
// card enlarged along the top, running well off the right edge with its words
// clear of the cut; the mark, wordmark and headline bottom-left. At this size
// the card keeps only its title line, so it still reads at half size.
// Strings: app.name, welcome.h1, the popup's On title (lib/locales/en.js).

export default function LinkRelayPromoTile() {
  return (
    <div id="lrt-tile">
      <Stage width={440} height={280} className="lr lrt">
        {() => (
          <>
            <div className="lrt-art">
              <StateCard tone="on" title={STR.onTitle(STR.window(2))} body={null} />
            </div>
            <div className="lrt-copy">
              <div className="lrt-brand">
                <img src={TILE} alt="" />
                <span>{STR.app}</span>
              </div>
              <div className="lrt-line">Open links in another browser window</div>
            </div>
          </>
        )}
      </Stage>
    </div>
  )
}
