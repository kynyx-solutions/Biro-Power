import { Link } from 'react-router-dom';
import { PHONE_HREF, PHONE_LABEL, REAPER_ALT, REAPER_IMG, SPECS, WHATSAPP_HREF } from '../data/site';

// Right-hand visuals for inner page heroes, so the hero never feels empty.
export function HeroReaper({ badge = 'Lithium 48V · 8 hr run time' }) {
  return (
    <div className="hero-visual">
      <div className="hero-visual-glow" />
      <img src={REAPER_IMG} width="1200" height="675" alt={REAPER_ALT} fetchPriority="high" />
      {badge && <span className="hero-visual-badge">{badge}</span>}
    </div>
  );
}

export function HeroBattery() {
  return (
    <div className="hero-visual hero-battery" aria-hidden="true">
      <div className="big-battery">
        <div className="big-battery-fill" />
        <div className="big-battery-text">
          <b>8 hr</b>
          <span>on one charge</span>
        </div>
      </div>
      <div className="hero-battery-row">
        <span><b>48V</b> 100Ah</span>
        <span><b>4 hr</b> charge</span>
        <span><b>0 L</b> fuel</span>
      </div>
    </div>
  );
}

export function HeroCallCard() {
  return (
    <div className="hero-visual">
      <a className="call-card" href={PHONE_HREF}>
        <span className="call-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none"><path d="M4 5c0-1 1-1 1-1h3l2 5-2 1a11 11 0 005 5l1-2 5 2v3s0 1-1 1c-8 0-14-6-14-14z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>
        </span>
        <small>Call us for price &amp; demo</small>
        <b>{PHONE_LABEL}</b>
        <span className="call-cta">Tap to call →</span>
      </a>
    </div>
  );
}

export function PageHero({ eyebrow, title, lede, children, visual = <HeroReaper /> }) {
  return (
    <section className={`page-hero${visual ? ' has-visual' : ''}`}>
      <div className="wrap page-hero-grid">
        <div>
          <div className="eyebrow">{eyebrow}</div>
          <h1 className="display page-title">{title}</h1>
          {lede && <p className="lede">{lede}</p>}
          {children}
        </div>
        {visual}
      </div>
    </section>
  );
}

export function SectionHead({ eyebrow, title, lede, id, num }) {
  return (
    <div className="head reveal">
      <div>
        <div className="eyebrow">{num && <span className="sec-num">{num}</span>}{eyebrow}</div>
        <h2 id={id} className="h2">{title}</h2>
      </div>
      {lede && <p className="lede">{lede}</p>}
    </div>
  );
}

export function SpecList() {
  return (
    <dl className="specs stagger">
      {SPECS.map(([k, v]) => (
        <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
      ))}
    </dl>
  );
}

export function MachineStage({ lazy = true }) {
  return (
    <div className="machine-stage reveal">
      <img src={REAPER_IMG} width="1200" height="675" loading={lazy ? 'lazy' : undefined} alt={REAPER_ALT} />
    </div>
  );
}

export function CtaButtons({ dark = true }) {
  return (
    <div className="cta-row">
      <a className="btn btn-primary" href={PHONE_HREF}>Call for price</a>
      <Link className={`btn ${dark ? 'btn-glass' : 'btn-ink'}`} to="/contact">Book a field demo</Link>
    </div>
  );
}

export function CtaBand() {
  return (
    <section className="contact" aria-labelledby="cta-title">
      <div className="wrap">
        <div className="eyebrow">Farmer, FPO or hiring centre?</div>
        <h2 id="cta-title" className="h2">Get the price or book a field demo</h2>
        <div>
          <p>Call us for the Byjo reaper price, a field demo, delivery, spare parts, or bulk orders for FPOs and custom hiring centres.</p>
          <div className="cta-row">
            <a className="btn btn-primary" href={PHONE_HREF}>Call {PHONE_LABEL}</a>
            <Link className="btn btn-white" to="/contact">Contact details</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

const WHY = [
  {
    title: 'A full day on one charge',
    text: "8 hours of run time from the 48V 100Ah lithium pack. Charge for 4 hours and it's ready again.",
    icon: <svg viewBox="0 0 24 24" width="22" height="22" fill="none"><rect x="2.5" y="7" width="17" height="10" rx="2" stroke="currentColor" strokeWidth="2" /><path d="M21.5 10.5v3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /><path d="M5.5 10h8v4h-8z" fill="currentColor" /></svg>,
  },
  {
    title: 'No fuel to buy or carry',
    text: 'No trips to the pump and no fuel cans in the field. The reaper charges from electricity.',
    icon: <svg viewBox="0 0 24 24" width="22" height="22" fill="none"><path d="M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h14M15 9h2.5a1.5 1.5 0 0 1 1.5 1.5V17a1.5 1.5 0 0 0 3 0V8l-3-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><path d="M3 3l18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>,
  },
  {
    title: 'Quiet and clean',
    text: 'An electric drive means no exhaust fumes and far less noise while you work.',
    icon: <svg viewBox="0 0 24 24" width="22" height="22" fill="none"><path d="M12 3c3 3.5 6 6.6 6 10a6 6 0 0 1-12 0c0-3.4 3-6.5 6-10z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>,
  },
  {
    title: 'Less to maintain',
    text: 'No engine oil, spark plug or carburettor to service, so there are fewer parts to wear out.',
    icon: <svg viewBox="0 0 24 24" width="22" height="22" fill="none"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4 2.5-2.5z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>,
  },
];

export function WhyGrid() {
  return (
    <div className="why-grid stagger">
      {WHY.map((w) => (
        <div className="why-card" key={w.title}>
          <div className="why-icon">{w.icon}</div>
          <h3>{w.title}</h3>
          <p>{w.text}</p>
        </div>
      ))}
    </div>
  );
}

export function CompareTable() {
  const rows = [
    ['Runs on', 'Lithium battery', 'Petrol or diesel'],
    ['Exhaust fumes', 'None', 'Yes'],
    ['Engine oil & spark plug', 'Not needed', 'Regular service'],
    ['Noise', 'Low', 'Engine noise'],
  ];
  return (
    <div className="compare stagger" role="table" aria-label="Byjo battery reaper compared with a typical engine reaper">
      <div className="compare-row compare-head" role="row">
        <div role="columnheader"><span className="sr-only">Feature</span></div>
        <div role="columnheader" className="yes">Byjo battery</div>
        <div role="columnheader">Engine reaper</div>
      </div>
      {rows.map(([k, a, b]) => (
        <div className="compare-row" role="row" key={k}>
          <div role="cell">{k}</div>
          <div role="cell" className="yes">{a}</div>
          <div role="cell">{b}</div>
        </div>
      ))}
    </div>
  );
}

const STEPS = [
  ['Call for the price', "Tell us your district, crop and land size. We'll share the price and answer your questions."],
  ['See it in a field', 'Book a demo and watch the Byjo reaper cut before you decide.'],
  ['Order and delivery', 'Place your order and we deliver the reaper, with a walkthrough of charging and safe use.'],
  ['Spare parts & service', 'Spare parts and service come from our team in Bihar, close to the farms we build for.'],
];

export function Steps() {
  return (
    <ol className="steps stagger">
      {STEPS.map(([h, p], i) => (
        <li key={h}><span className="step-n">{String(i + 1).padStart(2, '0')}</span><h3>{h}</h3><p>{p}</p></li>
      ))}
    </ol>
  );
}

const FAQS = [
  ['How long does the Byjo reaper run on one charge?', 'About 8 hours of run time on a full charge of its 48V 100Ah lithium battery.'],
  ['How long does it take to charge?', 'A full charge takes about 4 hours, so you can charge it overnight and work the next day.'],
  ['Does it need petrol or diesel?', 'No. The Byjo reaper runs entirely on its lithium battery. No fuel, no engine oil and no exhaust fumes.'],
  ['What is the price?', 'PRICE'],
  ['Can I see it working before I buy?', 'Yes. Call us to book a field demo.'],
  ['Do you sell to FPOs and custom hiring centres?', 'Yes. Call us for bulk orders for FPOs, cooperatives and custom hiring centres.'],
  ['Do you provide delivery and spare parts?', 'Yes. We deliver the reaper and supply spare parts and service from our team in Bihar.'],
  ['Do you have dealers?', 'Not yet. We sell directly for now and plan to appoint dealers in the future. Call us if you are interested.'],
  ['Who makes it?', 'Biro Power Private Limited, based in Patna, Bihar. The Byjo reaper is designed and built in Bihar.'],
];

export function FaqList({ limit }) {
  const items = limit ? FAQS.slice(0, limit) : FAQS;
  return (
    <div className="faq stagger">
      {items.map(([q, a]) => (
        <details key={q}>
          <summary>{q}</summary>
          {a === 'PRICE' ? (
            <p>The price is shared on request. Call us on <a href={PHONE_HREF}>{PHONE_LABEL}</a> with your district and land size.</p>
          ) : (
            <p>{a}</p>
          )}
        </details>
      ))}
    </div>
  );
}

// Who buys Byjo (shown once, on the home page).
const BUYERS = [
  ['Farmers', 'Small and marginal farmers who want to harvest their own crop on time, without waiting for labour or a hired machine.'],
  ['FPOs & cooperatives', 'Farmer groups buying for members. Ask us about bulk orders and a demo for your group.'],
  ['Custom hiring centres', 'Rent the reaper out to farmers in your area during harvest season. Call us for bulk pricing.'],
];

export function BuyerGrid() {
  return (
    <div className="buyer-grid stagger buyer-grid-3">
      {BUYERS.map(([h, p]) => (
        <div className="buyer" key={h}>
          <h3>{h}</h3>
          <p>{p}</p>
        </div>
      ))}
    </div>
  );
}

// Hero card for the About page: the Rashtrapati Bhavan recognition.
export function HeroRecognition() {
  return (
    <div className="hero-visual">
      <div className="recog-card">
        <span className="recog-date">15 August 2026 · Independence Day</span>
        <b>Rashtrapati Bhavan</b>
        <p>Biro Power was one of five startups from across India invited to the President&apos;s &ldquo;At Home&rdquo; reception.</p>
        <span className="recog-foot">Represented by co-founder Maya Ramsamujh Verma</span>
      </div>
    </div>
  );
}

// Hero card for the FAQ page: ask on WhatsApp.
export function HeroWhatsApp() {
  return (
    <div className="hero-visual">
      <a className="wa-card" href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer">
        <span className="wa-card-icon" aria-hidden="true">
          <svg viewBox="0 0 32 32" width="30" height="30"><path fill="currentColor" d="M16.04 3C9.4 3 4 8.36 4 14.97c0 2.11.56 4.17 1.62 5.99L4 29l8.27-1.6a12.1 12.1 0 0 0 3.77.6C22.68 28 28 22.64 28 16.03 28 9.42 22.68 3 16.04 3Zm5.44 15.5c-.3-.15-1.76-.86-2.03-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.47a9 9 0 0 1-1.66-2.06c-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.38-.02-.53-.08-.15-.67-1.6-.92-2.2-.24-.57-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.48.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.08 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.28-.2-.58-.35Z" /></svg>
        </span>
        <small>Question not listed?</small>
        <b>Ask us on WhatsApp</b>
        <span className="wa-card-cta">Start chat →</span>
      </a>
    </div>
  );
}

// Battery care tips (Why battery page).
const CARE = [
  ['Charge after each day', 'Plug in at the end of the day so the battery is full for the next morning.'],
  ['Keep it dry and shaded', 'Park and charge the reaper under a roof, away from rain and strong afternoon sun.'],
  ['Use the right charger', 'Charge only with the charger meant for the Byjo battery.'],
  ['Call us for service', 'If the run time drops or something feels wrong, call our team for a check-up and spare parts.'],
];

export function CareTips() {
  return (
    <ol className="care-grid stagger">
      {CARE.map(([h, p], i) => (
        <li key={h}><span className="care-n">{i + 1}</span><h3>{h}</h3><p>{p}</p></li>
      ))}
    </ol>
  );
}

// Hero card for How to buy: what comes with the reaper.
export function HeroServices() {
  const items = ['Field demo before you buy', 'Delivery of the reaper', 'Walkthrough of charging and safe use', 'Spare parts and service from Bihar'];
  return (
    <div className="hero-visual">
      <div className="services-card">
        <small>Every Byjo comes with</small>
        <ul>
          {items.map((t) => <li key={t}>{t}</li>)}
        </ul>
      </div>
    </div>
  );
}
