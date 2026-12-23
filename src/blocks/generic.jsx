import { Link } from 'react-router-dom';
import Rich from '../components/Rich';
import RichContent from '../components/RichContent';
import { SectionHead, TwoLine } from '../components/common';
import { FaqItems } from './builtins';
import { youtubeId } from '../lib/youtube';

/* General-purpose blocks the admin can add to any page. All data comes from the block itself. */

const BG = { white: '', light: 'light', dark: 'dark', purple: 'block-purple' };
const bg = (d, fallback = 'white') => BG[d?.background || fallback] ?? '';

function Head({ d }) {
  if (!d.eyebrow && !d.title && !d.lede) return null;
  return <SectionHead eyebrow={d.eyebrow} title={d.title} lede={d.lede} />;
}

/** Internal links use the router; anything else opens normally. */
function Btn({ label, link, className }) {
  if (!label || !link) return null;
  if (/^\/(?!\/)/.test(link)) return <Link className={className} to={link}>{label}</Link>;
  const href = /^(https?:|tel:|mailto:|#)/i.test(link) ? link : `https://${link}`;
  return <a className={className} href={href} {...(/^https?:/i.test(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{label}</a>;
}


export function PageHeading({ d }) {
  return (
    <section className={`page-hero${d.image ? ' has-visual' : ''}`}>
      <div className="wrap page-hero-grid">
        <div>
          {d.eyebrow && <div className="eyebrow">{d.eyebrow}</div>}
          <h1 className="display page-title"><TwoLine title={d.title} accent={d.titleAccent} /></h1>
          {d.lede && <p className="lede">{d.lede}</p>}
          {d.buttonLabel && <div className="cta-row" style={{ marginTop: 26 }}><Btn className="btn btn-primary" label={d.buttonLabel} link={d.buttonLink} /></div>}
        </div>
        {d.image && <div className="hero-visual"><img src={d.image} alt={d.alt || ''} /></div>}
      </div>
    </section>
  );
}

export function RichText({ d }) {
  return (
    <section className={bg(d)}>
      <div className={`wrap${d.width === 'wide' ? '' : ' post-narrow block-narrow'}`}>
        <Head d={d} />
        <Rich value={d.html} className="reveal" />
      </div>
    </section>
  );
}

export function ImageText({ d }) {
  return (
    <section className={bg(d)}>
      <div className={`wrap image-text${d.imageSide === 'right' ? ' flip' : ''}`}>
        <div className="image-text-media reveal">{d.image ? <img src={d.image} alt={d.alt || ''} loading="lazy" /> : <div className="image-placeholder">Image</div>}</div>
        <div className="reveal">
          {d.eyebrow && <div className="eyebrow">{d.eyebrow}</div>}
          {d.title && <h2 className="h2" style={{ margin: '12px 0 18px' }}>{d.title}</h2>}
          <Rich value={d.html} className="prose-sm" />
          {d.buttonLabel && <div className="cta-row" style={{ marginTop: 24 }}><Btn className="btn btn-primary" label={d.buttonLabel} link={d.buttonLink} /></div>}
        </div>
      </div>
    </section>
  );
}

export function Cards({ d }) {
  const cols = ['2', '3', '4'].includes(String(d.columns)) ? String(d.columns) : '3';
  return (
    <section className={bg(d, 'light')}>
      <div className="wrap">
        <Head d={d} />
        <div className={`gcards gcards-${cols} stagger`}>
          {(d.items || []).map((it, i) => (
            <div className="gcard" key={i}>
              {it.image && <img src={it.image} alt="" loading="lazy" />}
              <div className="gcard-body">
                {it.title && <h3>{it.title}</h3>}
                <Rich value={it.text} className="prose-sm" />
                {it.linkLabel && <Btn className="gcard-link" label={`${it.linkLabel} →`} link={it.link} />}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Stats({ d }) {
  return (
    <section className={bg(d, 'dark')}>
      <div className="wrap">
        <Head d={d} />
        <div className="gstats stagger">
          {(d.items || []).map((it, i) => <div key={i}><b>{it.value}</b><span>{it.label}</span></div>)}
        </div>
      </div>
    </section>
  );
}

export function Faq({ d }) {
  return (
    <section className={bg(d, 'light')}>
      <div className="wrap">
        <Head d={d} />
        <FaqItems items={d.items || []} />
      </div>
    </section>
  );
}

export function Video({ d }) {
  const id = youtubeId(d.url);
  return (
    <section className={bg(d)}>
      <div className="wrap post-narrow block-narrow">
        <Head d={d} />
        {id ? (
          <div className="gvideo reveal">
            <iframe src={`https://www.youtube-nocookie.com/embed/${id}`} title={d.title || 'Video'} loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
          </div>
        ) : <p className="blog-note">Add a YouTube link to show the video.</p>}
        {d.caption && <p className="gcaption">{d.caption}</p>}
      </div>
    </section>
  );
}

export function Gallery({ d }) {
  return (
    <section className={bg(d)}>
      <div className="wrap">
        <Head d={d} />
        <div className="ggallery stagger">
          {(d.images || []).filter((im) => im.src).map((im, i) => (
            <figure key={i}>
              <img src={im.src} alt={im.alt || ''} loading="lazy" />
              {im.caption && <figcaption>{im.caption}</figcaption>}
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Cta({ d }) {
  const style = d.style === 'red' ? 'block-red' : d.style === 'dark' ? 'dark' : 'block-purple';
  return (
    <section className={`gcta ${style}`}>
      <div className="wrap">
        {d.eyebrow && <div className="eyebrow">{d.eyebrow}</div>}
        {d.title && <h2 className="h2">{d.title}</h2>}
        {d.text && <p>{d.text}</p>}
        <div className="cta-row">
          <Btn className="btn btn-white" label={d.buttonLabel} link={d.buttonLink} />
          <Btn className="btn btn-glass" label={d.button2Label} link={d.button2Link} />
        </div>
      </div>
    </section>
  );
}

export const Spacer = ({ d }) => <div aria-hidden="true" style={{ height: { small: 24, medium: 56, large: 104 }[d.size] || 56 }} />;

export function Html({ d }) {
  return (
    <section className={bg(d)}>
      <div className={`wrap${d.width === 'narrow' ? ' post-narrow block-narrow' : ''}`}>
        <RichContent html={d.html} className="html-block" />
      </div>
    </section>
  );
}
