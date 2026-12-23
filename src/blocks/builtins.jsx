import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Anatomy from '../components/Anatomy';
import ContactForm from '../components/ContactForm';
import CountUp from '../components/CountUp';
import DayInTheField from '../components/DayInTheField';
import PostCard from '../components/PostCard';
import Rich from '../components/Rich';
import Tilt from '../components/Tilt';
import {
  BuyerGrid, CareTips, CompareTable, CtaBand, CtaButtons, HeroBattery, HeroCallCard, HeroRecognition, HeroServices, HeroWhatsApp,
  PageHero, SectionHead, SpecList, Steps, TwoLine, WhyGrid,
} from '../components/common';
import { useContent } from '../content/context';
import useFetch from '../lib/useFetch';

/* The site's designed sections, as page-builder blocks. Words come from the content model. */

export const Num = ({ value }) => (/^\d+$/.test(String(value)) ? <CountUp to={Number(value)} /> : value);

export function HomeHero() {
  const { c, links } = useContent();
  const h = c.home.hero;
  const tickerItems = h.ticker.length ? Array.from({ length: Math.max(1, Math.ceil(8 / h.ticker.length)) }, () => h.ticker).flat() : [];
  return (
    <section className="hero-x" aria-labelledby="hero-title">
      <div className="hero-x-grid" aria-hidden="true" />
      <div className="wrap hero-x-inner">
        <div className="hero-x-copy">
          <h1 id="hero-title" className="hero-x-title">
            <span className="ln"><span>{h.line1}</span></span>
            <span className="ln"><span>{h.line2}</span></span>
            <span className="ln accent"><span>{h.line3}</span></span>
          </h1>
          <p className="hero-x-lede">{h.lede}</p>
          <div className="cta-row hero-x-cta">
            <a className="btn btn-primary btn-shine" href={links.phoneHref}>{h.primaryCta}</a>
            <Link className="btn btn-glass" to="/contact">{h.secondaryCta}</Link>
          </div>
          <ul className="hero-x-trust">{h.trust.map((t, i) => <li key={i}>{t}</li>)}</ul>
        </div>
        <div className="hero-x-stage">
          <div className="rings" aria-hidden="true"><span /><span /><span /></div>
          <div className="hero-x-machine">
            <Tilt max={5}><img src={c.business.reaperImage} width="1200" height="675" fetchPriority="high" alt={c.business.reaperAlt} /></Tilt>
          </div>
          {h.cards.slice(0, 3).map((card, i) => (
            <div className={`float-card fc-${i + 1}`} key={i}><b><Num value={card.value} />{card.unit}</b><span>{card.label}</span></div>
          ))}
        </div>
      </div>
      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          {[0, 1].map((k) => (
            <div className="ticker-set" key={k}>
              {tickerItems.map((t, i) => <span key={i} className="ticker-item"><span>{t}</span><i /></span>)}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HomeDay() {
  const { c } = useContent();
  return (
    <section className="dark day-section" aria-labelledby="day-title">
      <div className="wrap">
        <SectionHead id="day-title" eyebrow={c.home.day.eyebrow} title={c.home.day.title} lede={c.home.day.lede} />
        <div className="reveal"><DayInTheField /></div>
      </div>
    </section>
  );
}

export function HomeWho() {
  const { c } = useContent();
  return (
    <section className="light" aria-labelledby="who-title">
      <div className="wrap">
        <SectionHead id="who-title" eyebrow={c.home.who.eyebrow} title={c.home.who.title} lede={c.home.who.lede} />
        <BuyerGrid />
        <div className="more-link reveal"><Link to="/how-to-buy">{c.home.who.linkText}</Link></div>
      </div>
    </section>
  );
}

export function HomeStory() {
  const { c } = useContent();
  const s = c.home.story;
  return (
    <section aria-labelledby="story-title">
      <div className="wrap story-teaser">
        <div className="reveal">
          <div className="eyebrow">{s.eyebrow}</div>
          <h2 id="story-title" className="h2" style={{ marginTop: 12 }}>{s.title}</h2>
          <div className="lede" style={{ marginTop: 18 }}><Rich value={s.text} className="prose-sm" /></div>
          <div className="more-link"><Link to="/about">{s.linkText}</Link></div>
        </div>
        <div className="story-facts stagger">{s.facts.map((f, i) => <div key={i}><b>{f.value}</b><span>{f.label}</span></div>)}</div>
      </div>
    </section>
  );
}

export function ReaperHero() {
  const { c } = useContent();
  const r = c.reaper.hero;
  return (
    <section className="page-hero product-hero">
      <div className="wrap machine">
        <div>
          {r.flag && <span className="flag">{r.flag}</span>}
          <div className="eyebrow" style={{ display: 'block', marginTop: 22 }}>{r.eyebrow}</div>
          <h1 className="display page-title">{r.title}</h1>
          <p className="lede">{r.lede}</p>
          <CtaButtons />
        </div>
        <div className="machine-stage"><img src={c.business.reaperImage} width="1200" height="675" fetchPriority="high" alt={c.business.reaperAlt} /></div>
      </div>
    </section>
  );
}

export function ReaperParts() {
  const { c } = useContent();
  const p = c.reaper.parts;
  return (
    <section className="light" aria-labelledby="parts-title">
      <div className="wrap">
        <SectionHead id="parts-title" eyebrow={p.eyebrow} title={p.title} lede={p.lede} />
        <div className="reveal"><Anatomy /></div>
      </div>
    </section>
  );
}

export function ReaperSpecs() {
  const { c } = useContent();
  const s = c.reaper.specs;
  return (
    <section aria-labelledby="spec-title">
      <div className="wrap machine">
        <div className="reveal">
          <div className="eyebrow">{s.eyebrow}</div>
          <h2 id="spec-title" className="h2" style={{ margin: '12px 0 8px' }}>{s.title}</h2>
          <p className="lede">{s.lede}</p>
        </div>
        <div className="reveal"><SpecList /></div>
      </div>
    </section>
  );
}

export const WhyHero = () => {
  const h = useContent().c.whyBattery.hero;
  return <PageHero eyebrow={h.eyebrow} title={<TwoLine title={h.title} accent={h.titleAccent} />} lede={h.lede} visual={<HeroBattery />} />;
};

const Section = ({ light, id, eyebrow, title, lede, children }) => (
  <section className={light ? 'light' : ''} aria-labelledby={id}>
    <div className="wrap">
      <SectionHead id={id} eyebrow={eyebrow} title={title} lede={lede} />
      {children}
    </div>
  </section>
);

export const WhyBenefits = () => { const b = useContent().c.whyBattery.benefits; return <Section light id="benefits-title" eyebrow={b.eyebrow} title={b.title}><WhyGrid /></Section>; };
export const WhyCompare = () => { const b = useContent().c.whyBattery.compare; return <Section id="compare-title" eyebrow={b.eyebrow} title={b.title} lede={b.lede}><div className="compare-dark"><CompareTable /></div></Section>; };
export const WhyCare = () => { const b = useContent().c.whyBattery.care; return <Section light id="care-title" eyebrow={b.eyebrow} title={b.title} lede={b.lede}><CareTips /></Section>; };

export function BuyHero() {
  const { c, links } = useContent();
  const h = c.howToBuy.hero;
  return (
    <PageHero eyebrow={h.eyebrow} title={<TwoLine title={h.title} accent={h.titleAccent} />} lede={h.lede} visual={<HeroServices />}>
      <div className="cta-row" style={{ marginTop: 28 }}><a className="btn btn-primary" href={links.phoneHref}>Call {c.business.phoneLabel}</a></div>
    </PageHero>
  );
}
export const BuySteps = () => { const s = useContent().c.howToBuy.steps; return <Section light id="steps-title" eyebrow={s.eyebrow} title={s.title}><Steps /></Section>; };
export function BuyReady() {
  const r = useContent().c.howToBuy.ready;
  return (
    <section className="light" aria-labelledby="ready-title">
      <div className="wrap split">
        <div className="reveal"><div className="eyebrow">{r.eyebrow}</div><h2 id="ready-title" className="h2" style={{ marginTop: 12 }}>{r.title}</h2></div>
        <ul className="checklist stagger">{r.items.map((t, i) => <li key={i}>{t}</li>)}</ul>
      </div>
    </section>
  );
}

export const AboutHero = () => {
  const h = useContent().c.about.hero;
  return <PageHero eyebrow={h.eyebrow} title={<TwoLine title={h.title} accent={h.titleAccent} />} lede={h.lede} visual={<HeroRecognition />} />;
};

export const Figure = ({ value, suffix }) => (/^\d+$/.test(String(value)) ? <CountUp to={Number(value)} suffix={suffix || ''} /> : <>{value}{suffix}</>);

export function AboutStory() {
  const a = useContent().c.about;
  return (
    <section aria-labelledby="our-story-title">
      <div className="wrap about">
        <div className="reveal">
          <div className="eyebrow">{a.story.eyebrow}</div>
          <h2 id="our-story-title" className="h2" style={{ margin: '12px 0 24px' }}>{a.story.title}</h2>
          <p className="big">{a.story.big}</p>
          <Rich value={a.story.text} className="prose-sm about-text" />
        </div>
        <div className="mission reveal">
          <div className="eyebrow">{a.mission.eyebrow}</div>
          <p>{a.mission.text}</p>
          <div className="mission-figures stagger">{a.mission.figures.map((f, i) => <div key={i}><b><Figure value={f.value} suffix={f.suffix} /></b><span>{f.label}</span></div>)}</div>
        </div>
      </div>
    </section>
  );
}

export function FounderPhoto({ name, src }) {
  const [failed, setFailed] = useState(false);
  const words = String(name || '?').split(' ').filter(Boolean);
  const initials = `${words[0]?.[0] || '?'}${words.length > 1 ? words[words.length - 1][0] : ''}`;
  return (
    <div className="leader-photo">
      {failed || !src ? <span className="leader-initials" aria-hidden="true">{initials}</span> : <img src={src} alt={`Portrait of ${name}`} width="600" height="600" loading="lazy" onError={() => setFailed(true)} />}
    </div>
  );
}

export function AboutTeam() {
  const t = useContent().c.about.team;
  return (
    <section className="light" aria-labelledby="team-title">
      <div className="wrap">
        <div className="head reveal"><div><div className="eyebrow">{t.eyebrow}</div><h2 id="team-title" className="h2" style={{ marginTop: 12 }}>{t.title}</h2></div></div>
        <div className="leader-grid stagger">
          {t.people.map((f, i) => (
            <div className="leader" key={i}>
              <FounderPhoto name={f.name} src={f.photo} />
              <b>{f.name}</b>
              <small>{f.role}</small>
              <Rich value={f.bio} className="prose-sm leader-bio" />
              {f.highlights?.length > 0 && <ul className="leader-tags">{f.highlights.map((h, j) => <li key={j}>{h}</li>)}</ul>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export const FaqHero = () => {
  const h = useContent().c.faq.hero;
  return <PageHero eyebrow={h.eyebrow} title={<TwoLine title={h.title} accent={h.titleAccent} />} lede={h.lede} visual={<HeroWhatsApp />} />;
};

export function FaqItems({ items }) {
  return (
    <div className="faq stagger">
      {items.map((f, i) => (
        <details key={i}>
          <summary>{f.q}</summary>
          <Rich value={f.a} className="prose-sm faq-answer" />
        </details>
      ))}
    </div>
  );
}
export const FaqList = () => <section className="light"><div className="wrap"><FaqItems items={useContent().c.faq.items} /></div></section>;

export function ContactHero() {
  const k = useContent().c.contact.hero;
  return (
    <PageHero eyebrow={k.eyebrow} title={<TwoLine title={k.title} accent={k.titleAccent} />} lede={k.lede} visual={<HeroCallCard />}>
      <div className="cta-row" style={{ marginTop: 28 }}><a className="btn btn-glass" href="#enquiry">{k.formButton}</a></div>
    </PageHero>
  );
}

export function ContactMain() {
  const { c, links } = useContent();
  const k = c.contact;
  const b = c.business;
  return (
    <section className="light" id="enquiry" aria-label="Enquiry form and contact details">
      <div className="wrap contact-layout">
        <div className="reveal"><ContactForm /></div>
        <div className="contact-cards contact-side stagger">
          <a className="contact-card" href={links.phoneHref}><small>Phone</small><b>{b.phoneLabel}</b><span>{k.cards.phoneNote}</span></a>
          <a className="contact-card" href={links.whatsappHref} target="_blank" rel="noopener noreferrer"><small>WhatsApp</small><b>{b.phoneLabel}</b><span>{k.cards.whatsappNote}</span></a>
          <a className="contact-card" href={`mailto:${b.email}`}><small>Email</small><b>{b.email}</b><span>{k.cards.emailNote}</span></a>
          <a className="contact-card" href={links.mapsHref} target="_blank" rel="noopener noreferrer"><small>{k.cards.addressLabel}</small><b>{b.addressShort}</b><span>{b.address}</span></a>
        </div>
      </div>
    </section>
  );
}

export const BlogHero = () => {
  const h = useContent().c.blog.hero;
  return <PageHero eyebrow={h.eyebrow} title={<TwoLine title={h.title} accent={h.titleAccent} />} lede={h.lede} />;
};

export function BlogList() {
  const { c } = useContent();
  const [params, setParams] = useSearchParams();
  const tag = params.get('tag') || '';
  const page = Number(params.get('page') || 1);
  const { data, loading, error } = useFetch(`/api/posts?page=${page}${tag ? `&tag=${encodeURIComponent(tag)}` : ''}`);
  const go = (next) => setParams(Object.fromEntries(Object.entries(next).filter(([, v]) => v)));
  return (
    <section className="light">
      <div className="wrap">
        {data?.tags?.length > 0 && (
          <div className="tag-row" role="navigation" aria-label="Filter by topic">
            <button className={!tag ? 'on' : ''} onClick={() => go({})}>All</button>
            {data.tags.map((t) => <button key={t.tag} className={tag === t.tag ? 'on' : ''} onClick={() => go({ tag: t.tag })}>{t.tag}</button>)}
          </div>
        )}
        {loading ? <p className="blog-note">Loading posts…</p> : error ? <p className="blog-note">Posts could not be loaded right now.</p> : data.data.length === 0 ? (
          <p className="blog-note">{c.blog.empty}</p>
        ) : (
          <>
            <div className="post-grid">{data.data.map((p) => <PostCard key={p.id} p={p} />)}</div>
            {data.total > data.limit && (
              <div className="blog-pager">
                <button className="btn btn-glass" disabled={page <= 1} onClick={() => go({ tag, page: String(page - 1) })}>← Newer</button>
                <button className="btn btn-glass" disabled={page * data.limit >= data.total} onClick={() => go({ tag, page: String(page + 1) })}>Older →</button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

// The shared "Get the price" band.
export const CtaBlock = () => <CtaBand />;
