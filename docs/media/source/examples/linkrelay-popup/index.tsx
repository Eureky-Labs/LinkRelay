import { Stage } from '../../kit'
import { Dest, Popup, RouteForm, Scope, StateCard, STR, Summary, ToolbarIcon } from '../linkrelay-shared/Popup'

// Specimen: the shared LinkRelay popup in its two main states, plus the toolbar icon.
export default function LinkRelayPopupSpecimen() {
  return (
    <Stage width={840} height={700} specimen className="lr lr-spec">
      {() => (
        <div className="lr-canvas" style={{ position: 'absolute', inset: 0, display: 'flex', gap: 40, padding: 40, alignItems: 'flex-start' }}>
          <Popup style={{ boxShadow: 'var(--lr-shadow)' }}>
            <StateCard tone="off" title={STR.offTitle} body={STR.offBody} />
            <Scope value={0} />
            <RouteForm>
              <Dest n={2} meta={`${STR.tabs(3)} · ${STR.lastUsed}`} selected />
              <Dest n={3} meta={STR.tabs(5)} />
            </RouteForm>
          </Popup>
          <div style={{ display: 'grid', gap: 24 }}>
            <Popup style={{ boxShadow: 'var(--lr-shadow)' }}>
              <StateCard tone="on" title={STR.onTitle(STR.window(2))} body={STR.onBody} />
              <Scope value={0} />
              <Summary dest={STR.window(2)} />
            </Popup>
            <div style={{ display: 'flex', gap: 16 }}><ToolbarIcon /><ToolbarIcon badge /><ToolbarIcon badge open /></div>
          </div>
        </div>
      )}
    </Stage>
  )
}
