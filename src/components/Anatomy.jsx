import { useState } from 'react';
import { useContent } from '../content/context';

// Hotspots placed on the product photo (percent of image width / height).
// Hotspot positions on the product photo (percent of width / height), in order.
// The titles and descriptions come from Admin → Website → The Reaper.
const SPOTS = [
  { x: 14, y: 52 },
  { x: 41, y: 66 },
  { x: 61, y: 38 },
  { x: 58, y: 82 },
  { x: 90, y: 22 },
];

export default function Anatomy() {
  const { c } = useContent();
  const PARTS = c.reaper.parts.items.slice(0, SPOTS.length).map((p, i) => ({ ...p, id: String(i), ...SPOTS[i] }));
  const [active, setActive] = useState('0');
  const part = PARTS.find((p) => p.id === active) || PARTS[0];

  return (
    <div className="anatomy">
      <div className="anatomy-stage">
        <img src={c.business.reaperImage} width="1200" height="675" loading="lazy" alt={c.business.reaperAlt} />
        {PARTS.map((p, i) => (
          <button
            type="button"
            key={p.id}
            className={`hotspot${p.id === active ? ' on' : ''}`}
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
            onClick={() => setActive(p.id)}
            onMouseEnter={() => setActive(p.id)}
            aria-label={p.title}
            aria-pressed={p.id === active}
          >
            <span>{i + 1}</span>
          </button>
        ))}
      </div>
      <div className="anatomy-info">
        <ol className="anatomy-list">
          {PARTS.map((p, i) => (
            <li key={p.id}>
              <button type="button" className={p.id === active ? 'on' : ''} onClick={() => setActive(p.id)}>
                <em>{i + 1}</em>{p.title}
              </button>
            </li>
          ))}
        </ol>
        <div className="anatomy-detail" key={part?.id} aria-live="polite">
          <h3>{part?.title}</h3>
          <p>{part?.text}</p>
        </div>
      </div>
    </div>
  );
}
