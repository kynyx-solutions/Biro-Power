import { useState } from 'react';
import { REAPER_ALT, REAPER_IMG } from '../data/site';

// Hotspots placed on the product photo (percent of image width / height).
const PARTS = [
  { id: 'dividers', x: 14, y: 52, title: 'Four crop dividers', text: 'Pointed dividers separate the rows and guide the standing crop into the cutter, so several rows are cut in one pass.' },
  { id: 'cutter', x: 41, y: 66, title: 'Chain-driven cutter', text: 'A chain-driven cutting mechanism behind the dividers cuts the stalks as you walk forward.' },
  { id: 'body', x: 61, y: 38, title: 'Electric drive', text: 'The main body carries the electric drive, powered by a 48V 100Ah lithium battery. No engine, no fuel tank.' },
  { id: 'wheels', x: 58, y: 82, title: 'Treaded field tyres', text: 'Large treaded tyres keep grip on soft and uneven field soil.' },
  { id: 'handle', x: 90, y: 22, title: 'Push handle', text: 'A tall push handle with rubber grips lets one person steer the reaper while walking behind it.' },
];

export default function Anatomy() {
  const [active, setActive] = useState(PARTS[0].id);
  const part = PARTS.find((p) => p.id === active);

  return (
    <div className="anatomy">
      <div className="anatomy-stage">
        <img src={REAPER_IMG} width="1200" height="675" loading="lazy" alt={REAPER_ALT} />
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
        <div className="anatomy-detail" key={part.id} aria-live="polite">
          <h3>{part.title}</h3>
          <p>{part.text}</p>
        </div>
      </div>
    </div>
  );
}
