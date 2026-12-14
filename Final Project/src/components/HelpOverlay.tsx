import { motion } from 'framer-motion';
import { keyboardMap } from '../config/interactionConfig';
import type { VoiceGuidance } from '../voice/useVoiceGuidance';
import type { SensorBridge } from '../sensors/useSensorBridge';

const keyName = (k: string) => (k === ' ' ? 'Space' : k === 'ArrowLeft' ? '←' : k === 'ArrowRight' ? '→' : k.length === 1 ? k.toUpperCase() : k);

export function HelpOverlay({ onClose, voice, sensors }: { onClose: () => void; voice: VoiceGuidance; sensors: SensorBridge }) {
  const st = sensors.status;
  return (
    <motion.div className="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div className="help" role="dialog" aria-label="Help" onClick={(e) => e.stopPropagation()} initial={{ y: 16 }} animate={{ y: 0 }}>
        <h2>How this works</h2>
        <div className="help-grid">
          <div>
            <h4>Confirming</h4>
            <p>Nod forward to complete the current action. Nod right to enter the next action. Nod left to undo or return.</p>
            <h4>Motion</h4>
            <p>
              Steps with movement (chopping, twisting, whisking, pouring, flipping) show motion feedback under the illustration. It comes from the wearable sensors when they are connected, or from the <strong>Preview motion</strong> button. It is feedback only.
            </p>
            <h4>Timers</h4>
            <p>Times are references. Check the food, not the clock.</p>
            <h4>Wearable sensors</h4>
            <p>
              With the Raspberry Pi bridge running, a forward nod confirms, a nod to the right enters the next action and a nod to the left undoes. Hand movement only
              shows feedback — it never completes or measures a step.
            </p>
            <div className="voice-settings">
              <label>
                <span>Pi bridge address</span>
                <input type="url" value={st.url} onChange={(e) => sensors.setUrl(e.target.value)} spellCheck={false} />
              </label>
              <label className="check">
                <input type="checkbox" checked={st.enabled} onChange={(e) => sensors.setEnabled(e.target.checked)} />
                <span>Connect to sensors</span>
              </label>
              <button className="confirm is-secondary" onClick={sensors.connect}>Connect head and hand sensors</button>
              <p>Status: {st.enabled ? st.link : 'Connection disabled. Press Connect above.'}</p>
              {st.enabled && (
                <p className="muted">
                  Link: {st.link}
                  {st.source ? ` (${st.source})` : ''} · head {st.sensors.HF === false ? 'unavailable' : st.sensors.HF ? 'ok' : '—'} · hands{' '}
                  {st.sensors.LH === false || st.sensors.RH === false ? 'unavailable' : st.sensors.LH && st.sensors.RH ? 'ok' : '—'}
                  {st.handState ? ` · hand state: ${st.handState}` : ''}
                </p>
              )}
            </div>
            <h4>Tool check-ins</h4>
            <p>Pick up the highlighted tool. The station confirms pickup and return. Presence sensors cannot check blade orientation or whether the burner is off.</p>
          </div>
          <div>
            <h4>Keyboard</h4>
            <dl className="keys">
              <dt>{keyboardMap.confirm.map(keyName).join(' / ')}</dt>
              <dd>Confirm</dd>
              <dt>← / →</dt>
              <dd>Previous / next step</dd>
              <dt>{keyboardMap.undo.map(keyName).join(' / ')}</dt>
              <dd>Undo</dd>
              <dt>{keyName(keyboardMap.pause[0])}</dt>
              <dd>Pause / resume</dd>
              <dt>{keyName(keyboardMap.motion[0])}</dt>
              <dd>Preview motion on / off</dd>
              <dt>{keyName(keyboardMap.voice[0])}</dt>
              <dd>Read aloud / stop</dd>
              <dt>{keyboardMap.help.map(keyName).join(' / ')}</dt>
              <dd>This help</dd>
            </dl>
            <h4>Voice</h4>
            {voice.supported ? (
              <div className="voice-settings">
                <label>
                  <span>Voice</span>
                  <select value={voice.voiceURI ?? 'recorded'} onChange={(e) => voice.setVoiceURI(e.target.value || null)}>
                    <option value="recorded">Sarah · ElevenLabs recording</option>
                    <option value="browser">Browser default</option>
                    {voice.voices.map((v) => (
                      <option key={v.voiceURI} value={v.voiceURI}>
                        {v.name} ({v.lang})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="check">
                  <input type="checkbox" checked={voice.autoRead} onChange={(e) => voice.setAutoRead(e.target.checked)} />
                  <span>Read each new action aloud</span>
                </label>
                <button className="text-btn" onClick={() => voice.speak('This is how instructions will sound.', 'help-sample')}>
                  Hear a sample
                </button>
                <p className="muted">Voice generated with ElevenLabs. Uses Sarah recordings when the wording matches; otherwise uses your browser voice. Never plays when the page first loads.</p>
              </div>
            ) : (
              <p className="muted">This browser has no speech voices. All guidance is on screen.</p>
            )}
          </div>
        </div>
        <button className="confirm is-secondary" onClick={onClose}>
          Close
        </button>
      </motion.div>
    </motion.div>
  );
}
