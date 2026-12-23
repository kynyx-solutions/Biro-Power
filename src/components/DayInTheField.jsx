import { useEffect, useRef, useState } from 'react';
import { useContent } from '../content/context';

const FIELD_HOURS = 8; // run time per charge
const CHARGE_HOURS = 4; // full charging time
const TOTAL = FIELD_HOURS + CHARGE_HOURS;

// Sky colours across the timeline: [time, top, horizon]
const SKY = [
  [0, '#5D7FA8', '#F6B47C'],
  [1.5, '#5F96CC', '#CFE3F2'],
  [5, '#3F7FC0', '#BFDDF3'],
  [8, '#4E6A9A', '#F2A766'],
  [8.7, '#141C33', '#2B3557'],
  [12, '#0C1324', '#1B2440'],
];

function hexToRgb(h) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mix(a, b, k) {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`;
}
function skyAt(t) {
  for (let i = 0; i < SKY.length - 1; i++) {
    const [t0, top0, hor0] = SKY[i];
    const [t1, top1, hor1] = SKY[i + 1];
    if (t <= t1) {
      const k = (t - t0) / (t1 - t0);
      return `linear-gradient(180deg, ${mix(top0, top1, k)} 0%, ${mix(hor0, hor1, k)} 100%)`;
    }
  }
  const last = SKY[SKY.length - 1];
  return `linear-gradient(180deg, ${last[1]} 0%, ${last[2]} 100%)`;
}
function clockAt(hoursIntoDay) {
  const mins = Math.round((6 + hoursIntoDay) * 60);
  const h24 = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${h24 < 12 ? 'AM' : 'PM'}`;
}

const PLAY_SPEED = TOTAL / 10; // the whole day + night charge plays in about 10 seconds

const JUMPS = [
  { label: 'Sunrise', t: 0 },
  { label: '9 AM', t: 3 },
  { label: '12 PM', t: 6 },
  { label: 'Day done', t: 8 },
  { label: 'Charging', t: 10 },
  { label: 'Charged', t: 12 },
];

export default function DayInTheField() {
  const REAPER_IMG = useContent().c.business.reaperImage;
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [moving, setMoving] = useState(false);
  const [dragging, setDragging] = useState(false);

  const tRef = useRef(0);
  const target = useRef(null); // tween target (null when not tweening)
  const playingRef = useRef(false);
  const raf = useRef(0);
  const last = useRef(0);
  const touched = useRef(false);
  const sceneRef = useRef(null);
  const drag = useRef(null);
  const reduced = useRef(false);
  const visible = useRef(false);
  const userPaused = useRef(false); // only the Pause button stops the loop for good
  const resumeTimer = useRef(0);
  const holdUntil = useRef(0);

  const commit = (v) => {
    const nv = Math.max(0, Math.min(TOTAL, v));
    if (Math.abs(nv - tRef.current) > 0.0005) {
      tRef.current = nv;
      setT(nv);
      return true;
    }
    return false;
  };

  // One loop drives both "play" and "jump to" tweens. Tweens always start from the current value,
  // so any new input (drag, slider, another jump) can interrupt them cleanly.
  const loop = (now) => {
    const dt = Math.min(0.05, (now - (last.current || now)) / 1000);
    last.current = now;
    let active = false;
    if (playingRef.current) {
      active = true;
      if (holdUntil.current) {
        // brief pause on "Fully charged", then a new day starts at sunrise
        if (now >= holdUntil.current) { holdUntil.current = 0; commit(0); }
      } else {
        const next = tRef.current + dt * PLAY_SPEED;
        if (next >= TOTAL) { commit(TOTAL); holdUntil.current = now + 1200; }
        else commit(next);
      }
    } else if (target.current !== null) {
      const diff = target.current - tRef.current;
      if (Math.abs(diff) < 0.01) { commit(target.current); target.current = null; }
      else { commit(tRef.current + diff * Math.min(1, dt * 6)); active = true; }
    }
    setMoving(active && tRef.current < FIELD_HOURS);
    if (active) raf.current = requestAnimationFrame(loop);
    else { raf.current = 0; last.current = 0; }
  };
  const kick = () => { if (!raf.current) raf.current = requestAnimationFrame(loop); };
  const clearResume = () => { clearTimeout(resumeTimer.current); resumeTimer.current = 0; };
  const stopMotion = () => { playingRef.current = false; setPlaying(false); target.current = null; holdUntil.current = 0; clearResume(); };

  // Start (or continue) the endless loop, unless the visitor paused it or it's off screen.
  const startPlay = (force = false) => {
    if (reduced.current) return;
    if (!force && (userPaused.current || !visible.current || drag.current)) return;
    target.current = null;
    playingRef.current = true; setPlaying(true); kick();
  };
  // After the visitor drags or jumps, carry on playing from there a few seconds later.
  const scheduleResume = () => {
    clearResume();
    resumeTimer.current = setTimeout(() => startPlay(), 3500);
  };

  const jumpTo = (v) => {
    touched.current = true;
    playingRef.current = false; setPlaying(false); holdUntil.current = 0;
    if (reduced.current) commit(v);
    else { target.current = v; kick(); }
    scheduleResume();
  };
  const togglePlay = () => {
    touched.current = true;
    if (playingRef.current) { userPaused.current = true; stopMotion(); return; }
    userPaused.current = false;
    if (reduced.current) { commit(tRef.current >= TOTAL - 0.01 ? 0 : FIELD_HOURS); return; }
    startPlay(true);
  };

  // Loop forever while the scene is on screen; pause (without counting as a user pause) when it scrolls away.
  useEffect(() => {
    reduced.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const el = sceneRef.current;
    if (!el || reduced.current || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([e]) => {
      visible.current = e.isIntersecting;
      if (e.isIntersecting) startPlay();
      else { playingRef.current = false; setPlaying(false); clearResume(); }
    }, { threshold: 0.35 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf.current); raf.current = 0; clearResume(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Push the reaper: dragging left across the field moves time forward (the reaper drives right-to-left).
  const onPointerDown = (e) => {
    touched.current = true;
    stopMotion();
    const w = sceneRef.current.getBoundingClientRect().width;
    drag.current = { x: e.clientX, t: tRef.current, w, id: e.pointerId };
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const changed = commit(d.t - (dx / d.w) * FIELD_HOURS * 1.25);
    setMoving(changed && tRef.current < FIELD_HOURS);
  };
  const onPointerUp = (e) => {
    if (drag.current && drag.current.id === e.pointerId) drag.current = null;
    setDragging(false);
    setMoving(false);
    scheduleResume();
  };

  const inField = t <= FIELD_HOURS;
  // After the day: post appears -> cable unrolls -> plug goes in -> switch on -> charging.
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const PLUG_IN = FIELD_HOURS + 0.7; // moment the plug is fully in
  const postIn = clamp01((t - FIELD_HOURS) / 0.15);
  const cableOut = clamp01((t - FIELD_HOURS - 0.15) / 0.4);
  const plugIn = clamp01((t - FIELD_HOURS - 0.55) / 0.15);
  const powered = t >= PLUG_IN;
  const battery = inField
    ? 100 - (t / FIELD_HOURS) * 100
    : clamp01((t - PLUG_IN) / (TOTAL - PLUG_IN)) * 100;
  const chargeHours = (battery / 100) * CHARGE_HOURS;
  const progress = inField ? t / FIELD_HOURS : 1;
  const hoursLeft = inField ? FIELD_HOURS - t : 0;
  const worked = Math.min(t, FIELD_HOURS);

  let status;
  if (t < 0.15) status = 'Fully charged. Off to the field.';
  else if (inField && t < FIELD_HOURS - 0.15) status = 'Still cutting. No fuel stop needed.';
  else if (inField) status = "Day's work done. Plug in tonight.";
  else if (plugIn < 1) status = 'Connecting the charger…';
  else if (t < TOTAL - 0.1) status = 'Plugged in. Charging overnight.';
  else status = 'Fully charged. Ready for tomorrow.';

  const dayK = worked / FIELD_HOURS;
  const sunX = 6 + dayK * 88;
  const sunY = 56 - Math.sin(dayK * Math.PI) * 42;
  const night = Math.min(1, Math.max(0, (t - FIELD_HOURS) / 0.7));
  const reaperLeft = `calc((100% - var(--rw) - 4%) * ${1 - progress} + 2%)`;

  const valueText = inField
    ? `${clockAt(t)}, battery ${Math.round(battery)} percent, ${hoursLeft.toFixed(1)} hours of run time left`
    : `Charging, ${Math.round(battery)} percent`;

  const dusk = Math.min(1, Math.max(0, (t - 6.5) / 1.5)) * (1 - night); // golden hour before night
  const groundShade = Math.max(night * 0.62, dusk * 0.18);

  return (
    <div className="day day-x" ref={sceneRef}>
      <div className="day-main">
        <div
          className={`scene${dragging ? ' is-dragging' : ''}`}
          style={{ background: skyAt(t) }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          {/* sky */}
          <div className="sun" style={{ left: `${sunX}%`, top: `${sunY}%`, opacity: 1 - night }} aria-hidden="true" />
          <div className="moon" style={{ opacity: night }} aria-hidden="true" />
          <div className="stars" style={{ opacity: night * 0.9 }} aria-hidden="true" />
          <div className="clouds" style={{ opacity: 0.85 - night * 0.7 }} aria-hidden="true"><i /><i /><i /></div>
          {t < 2.5 && (
            <svg className="birds" viewBox="0 0 120 40" aria-hidden="true">
              <path d="M10 20 q6 -8 12 0 q6 -8 12 0" /><path d="M48 10 q5 -6 10 0 q5 -6 10 0" /><path d="M80 24 q4 -5 8 0 q4 -5 8 0" />
            </svg>
          )}

          <div className="horizon-haze" style={{ opacity: 1 - night * 0.8 }} aria-hidden="true" />

          {/* field */}
          <div className="ground" aria-hidden="true" style={{ '--rx': reaperLeft }}>
            {/* real wheat photo: standing crop on the uncut side, flattened stubble on the cut side */}
            <div className="field-photo-standing" />
            <div className="field-photo-cut" />
            <div className="cut-edge" />
            <div className="ground-shade" style={{ opacity: groundShade }} />

            <div className={`reaper-wrap${moving ? ' moving' : ''}`} style={{ left: 'var(--rx)' }}>
              <span className="chaff"><i /><i /><i /><i /><i /><i /></span>
              <img className="mini-reaper" src={REAPER_IMG} alt="" draggable="false" />

              {/* charging rig: post + switchboard + cable, drawn in the reaper's own coordinate space */}
              {!inField && (
                <svg className={`charge-rig${powered ? ' powered' : ''}`} viewBox="0 0 380 160" style={{ opacity: postIn }}>
                  {/* post */}
                  <rect x="306" y="34" width="9" height="128" rx="2" fill="#6B4A2B" />
                  <rect x="306" y="34" width="3" height="128" fill="#8A6440" />
                  {/* switchboard */}
                  <rect x="288" y="42" width="44" height="46" rx="4" fill="#F4F1EA" stroke="#BDB6A6" strokeWidth="1.5" />
                  <rect x="296" y="48" width="12" height="16" rx="2" fill="#E2DDD1" stroke="#A9A291" />
                  <rect className="switch-toggle" x="298" y={powered ? 50 : 56} width="8" height="6" rx="1.5" fill={powered ? '#2F8F57' : '#8C877A'} />
                  <circle className="board-led" cx="322" cy="53" r="3.2" fill={powered ? '#3BD47A' : '#E2463A'} />
                  {/* socket */}
                  <rect x="300" y="68" width="24" height="16" rx="3" fill="#E6E1D5" stroke="#A9A291" />
                  <circle cx="307" cy="76" r="1.8" fill="#4A463E" /><circle cx="317" cy="76" r="1.8" fill="#4A463E" /><circle cx="312" cy="71.5" r="1.8" fill="#4A463E" />
                  {/* cable: from the battery box, along the ground, up the post */}
                  <path
                    className="rig-cable"
                    d="M146 98 C 164 136, 228 142, 280 136 C 298 133, 304 116, 302 92"
                    pathLength="1"
                    strokeDasharray="1"
                    strokeDashoffset={1 - cableOut}
                  />
                  {powered && (
                    <path className="rig-current" d="M146 98 C 164 136, 228 142, 280 136 C 298 133, 304 116, 302 92" />
                  )}
                  {/* plug: rides up with the cable end, then pushes into the socket */}
                  {cableOut > 0.98 && (
                    <g transform={`translate(0 ${(1 - plugIn) * 10})`}>
                      <rect x="304" y="78" width="16" height="14" rx="2.5" fill="#26221E" />
                      <rect x="308" y="74" width="2.2" height="5" fill="#C9C2B0" />
                      <rect x="314" y="74" width="2.2" height="5" fill="#C9C2B0" />
                    </g>
                  )}
                  {/* light from the board at night */}
                  <circle cx="310" cy="64" r="34" fill="url(#boardGlow)" opacity={night * 0.8} />
                  <defs>
                    <radialGradient id="boardGlow"><stop offset="0" stopColor="#FFE7A8" stopOpacity="0.55" /><stop offset="1" stopColor="#FFE7A8" stopOpacity="0" /></radialGradient>
                  </defs>
                </svg>
              )}
              {!inField && powered && (
                <span className="plug-badge">
                  <svg viewBox="0 0 24 24" fill="none" width="13" height="13"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z" fill="currentColor" /></svg>
                  {Math.round(battery)}%
                </span>
              )}
            </div>

            {night > 0.5 && <span className="fireflies"><i /><i /><i /><i /><i /></span>}
          </div>

          {/* overlays */}
          <button
            type="button"
            className="play-btn"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={togglePlay}
            aria-label={playing ? 'Pause the day' : 'Play the day'}
          >
            {playing ? (
              <svg viewBox="0 0 24 24" width="18" height="18"><rect x="6" y="5" width="4" height="14" fill="currentColor" /><rect x="14" y="5" width="4" height="14" fill="currentColor" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" width="18" height="18"><path d="M7 4.5v15l13-7.5z" fill="currentColor" /></svg>
            )}
            <span>{playing ? 'Pause' : 'Play'}</span>
          </button>
          {!touched.current && !playing && t < 0.01 && <span className="drag-hint" aria-hidden="true">← Drag the reaper</span>}

        </div>

        <div className="slider-wrap">
            <div className="day-jumps" role="group" aria-label="Jump to a time">
            {JUMPS.map((j) => (
              <button type="button" key={j.label} className={Math.abs(t - j.t) < 0.25 ? 'on' : ''} onClick={() => jumpTo(j.t)}>
                {j.label}
              </button>
            ))}
          </div>
          <input
            type="range"
            className="day-slider"
            min="0"
            max={TOTAL}
            step="0.05"
            value={t}
            aria-label="Move through a working day"
            aria-valuetext={valueText}
            onPointerDown={() => { touched.current = true; stopMotion(); }}
            onPointerUp={scheduleResume}
            onKeyDown={() => { touched.current = true; stopMotion(); }}
            onChange={(e) => { touched.current = true; stopMotion(); commit(parseFloat(e.target.value)); scheduleResume(); }}
            style={{ '--pos': `${(t / TOTAL) * 100}%`, '--split': `${(FIELD_HOURS / TOTAL) * 100}%` }}
          />
          <div className="slider-ticks" aria-hidden="true">
            <span style={{ left: 0 }}>6 AM</span>
            <span style={{ left: `${(FIELD_HOURS / TOTAL) * 100}%` }}>2 PM</span>
            <span style={{ left: '100%' }}>Charged</span>
          </div>
        </div>
      </div>

      <aside className="day-side">
        <div className="side-clock">
          <div className="readout-label">{inField ? 'In the field' : 'Overnight charge'}</div>
          <div className="readout-clock">{inField ? clockAt(t) : powered ? `${chargeHours.toFixed(1)} / 4 hr` : 'Plugging in'}</div>
          <p className="readout-status" aria-live="polite">{status}</p>
        </div>

        <div className="gauge" data-low={battery < 20 ? 'true' : 'false'} data-charging={powered && battery < 99.5 ? 'true' : 'false'}>
          <div className="gauge-cell">
            <div className="gauge-fill" style={{ height: `${battery}%` }} />
            <div className="gauge-text">
              <b>{Math.round(battery)}<small>%</small></b>
              <span>{inField ? `${hoursLeft.toFixed(1)} hr left` : !powered ? 'Plugging in' : battery >= 99.5 ? 'Full' : 'Charging'}</span>
            </div>
          </div>
          <div className="gauge-cap" />
        </div>

        <div className="side-stats">
          <div><b>{worked.toFixed(1)}<small> hr</small></b><span>Worked</span></div>
          <div><b>0<small> L</small></b><span>Fuel used</span></div>
          <div><b>48<small> V</small></b><span>Lithium</span></div>
          <div><b>{powered ? 'On' : 'Off'}</b><span>Charger</span></div>
        </div>
      </aside>
    </div>
  );
}
