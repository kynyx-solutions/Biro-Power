import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { useContent } from '../content/context';

/* Every word here comes from the content model (Admin → Website). */

// Right-hand visuals for inner page heroes, so the hero never feels empty.
export function HeroReaper({ badge = 'Lithium 48V · 8 hr run time' }) {
  const { c } = useContent();
  return (
    <div className="hero-visual">
      <div className="hero-visual-glow" />
      <img src={c.business.reaperImage} width="1200" height="675" alt={c.business.reaperAlt} fetchPriority="high" />
      {badge && <span className="hero-visual-badge">{badge}</span>}
    </div>
  );
}

export function HeroBattery() {
  const { c } = useContent();
  const h = c.whyBattery.hero;
  return (
    <div className="hero-visual hero-battery" aria-hidden="true">
      <div className="big-battery">
        <div className="big-battery-fill" />
        <div className="big-battery-text">
          <b>{h.batteryBig}</b>
          <span>{h.batteryLabel}</span>
        </div>
      </div>
      <div className="hero-battery-row">
        {h.chips.map((ch, i) => <span key={i}><b>{ch.value}</b> {ch.label}</span>)}
      </div>
    </div>
  );
}

export function HeroCallCard() {
  const { c, links } = useContent();
  return (
    <div className="hero-visual">
      <a className="call-card" href={links.phoneHref}>
        <span className="call-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none"><path d="M4 5c0-1 1-1 1-1h3l2 5-2 1a11 11 0 005 5l1-2 5 2v3s0 1-1 1c-8 0-14-6-14-14z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>
        </span>
        <small>Call us for price &amp; demo</small>
        <b>{c.business.phoneLabel}</b>
        <span className="call-cta">Tap to call →</span>
      </a>
    </div>
  );
}

/** Page title with an optional second line in the accent colour. */
export const TwoLine = ({ title, accent }) => (accent ? <>{title}<br /><span>{accent}</span></> : title);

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

export function SectionHead({ eyebrow, title, lede, id }) {
  return (
    <div className="head reveal">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h2 id={id} className="h2">{title}</h2>
      </div>
      {lede && <p className="lede">{lede}</p>}
    </div>
  );
}

export function SpecList() {
  const { c } = useContent();
  return (
    <dl className="specs stagger">
      {c.specs.map((s, i) => (
        <div key={i}><dt>{s.label}</dt><dd>{s.value}</dd></div>
      ))}
    </dl>
  );
}

export function CtaButtons({ dark = true }) {
  const { c, links } = useContent();
  return (
    <div className="cta-row">
      <a className="btn btn-primary" href={links.phoneHref}>{c.home.hero.primaryCta}</a>
      <Link className={`btn ${dark ? 'btn-glass' : 'btn-ink'}`} to="/contact">{c.home.hero.secondaryCta}</Link>
    </div>
  );
}

export function CtaBand() {
  const { c, links } = useContent();
  return (
    <section className="contact" aria-labelledby="cta-title">
      <div className="wrap">
        <div className="eyebrow">{c.cta.eyebrow}</div>
        <h2 id="cta-title" className="h2">{c.cta.title}</h2>
        <div>
          <p>{c.cta.text}</p>
          <div className="cta-row">
            <a className="btn btn-primary" href={links.phoneHref}>Call {c.business.phoneLabel}</a>
            <Link className="btn btn-white" to="/contact">{c.cta.secondary}</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

// Icons for the benefit cards, by position. Extra cards reuse them in turn.
const WHY_ICONS = [
  <svg key="0" viewBox="0 0 24 24" width="22" height="22" fill="none"><rect x="2.5" y="7" width="17" height="10" rx="2" stroke="currentColor" strokeWidth="2" /><path d="M21.5 10.5v3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /><path d="M5.5 10h8v4h-8z" fill="currentColor" /></svg>,
  <svg key="1" viewBox="0 0 24 24" width="22" height="22" fill="none"><path d="M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h14M15 9h2.5a1.5 1.5 0 0 1 1.5 1.5V17a1.5 1.5 0 0 0 3 0V8l-3-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><path d="M3 3l18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>,
  <svg key="2" viewBox="0 0 24 24" width="22" height="22" fill="none"><path d="M12 3c3 3.5 6 6.6 6 10a6 6 0 0 1-12 0c0-3.4 3-6.5 6-10z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>,
  <svg key="3" viewBox="0 0 24 24" width="22" height="22" fill="none"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4 2.5-2.5z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>,
];

export function WhyGrid() {
  const { c } = useContent();
  return (
    <div className="why-grid stagger">
      {c.whyBattery.benefits.items.map((w, i) => (
        <div className="why-card" key={i}>
          <div className="why-icon">{WHY_ICONS[i % WHY_ICONS.length]}</div>
          <h3>{w.title}</h3>
          <p>{w.text}</p>
        </div>
      ))}
    </div>
  );
}

export function CompareTable() {
  const { c } = useContent();
  const t = c.whyBattery.compare;
  return (
    <div className="compare stagger" role="table" aria-label={t.title}>
      <div className="compare-row compare-head" role="row">
        <div role="columnheader"><span className="sr-only">Feature</span></div>
        <div role="columnheader" className="yes">{t.colA}</div>
        <div role="columnheader">{t.colB}</div>
      </div>
      {t.rows.map((r, i) => (
        <div className="compare-row" role="row" key={i}>
          <div role="cell">{r.feature}</div>
          <div role="cell" className="yes">{r.a}</div>
          <div role="cell">{r.b}</div>
        </div>
      ))}
    </div>
  );
}

export function Steps() {
  const { c } = useContent();
  return (
    <ol className="steps stagger">
      {c.howToBuy.steps.items.map((s, i) => (
        <li key={i}><span className="step-n">{String(i + 1).padStart(2, '0')}</span><h3>{s.title}</h3><p>{s.text}</p></li>
      ))}
    </ol>
  );
}

/** Replaces {phone} in a text with a tap-to-call link. */
function WithPhone({ text }) {
  const { c, links } = useContent();
  const parts = String(text || '').split('{phone}');
  return parts.map((p, i) => (
    <Fragment key={i}>
      {p}
      {i < parts.length - 1 && <a href={links.phoneHref}>{c.business.phoneLabel}</a>}
    </Fragment>
  ));
}

export function FaqList() {
  const { c } = useContent();
  return (
    <div className="faq stagger">
      {c.faq.items.map((f, i) => (
        <details key={i}>
          <summary>{f.q}</summary>
          <p><WithPhone text={f.a} /></p>
        </details>
      ))}
    </div>
  );
}

export function BuyerGrid() {
  const { c } = useContent();
  return (
    <div className="buyer-grid stagger buyer-grid-3">
      {c.home.who.buyers.map((b, i) => (
        <div className="buyer" key={i}>
          <h3>{b.title}</h3>
          <p>{b.text}</p>
        </div>
      ))}
    </div>
  );
}

export function HeroRecognition() {
  const { c } = useContent();
  const r = c.about.recognition;
  return (
    <div className="hero-visual">
      <div className="recog-card">
        <span className="recog-date">{r.date}</span>
        <b>{r.title}</b>
        <p>{r.text}</p>
        <span className="recog-foot">{r.foot}</span>
      </div>
    </div>
  );
}

export function HeroWhatsApp() {
  const { links } = useContent();
  return (
    <div className="hero-visual">
      <a className="wa-card" href={links.whatsappHref} target="_blank" rel="noopener noreferrer">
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

export function CareTips() {
  const { c } = useContent();
  return (
    <ol className="care-grid stagger">
      {c.whyBattery.care.items.map((t, i) => (
        <li key={i}><span className="care-n">{i + 1}</span><h3>{t.title}</h3><p>{t.text}</p></li>
      ))}
    </ol>
  );
}

export function HeroServices() {
  const { c } = useContent();
  const s = c.howToBuy.services;
  return (
    <div className="hero-visual">
      <div className="services-card">
        <small>{s.label}</small>
        <ul>
          {s.items.map((t, i) => <li key={i}>{t}</li>)}
        </ul>
      </div>
    </div>
  );
}
