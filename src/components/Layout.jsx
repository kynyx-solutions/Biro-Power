import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { NAV } from '../data/site';
import { useContent } from '../content/context';
import SeoExtras from './SeoExtras';
import { exitPreview, inPreview } from '../lib/preview';

// Fade sections in as they scroll into view, and stagger the children of `.stagger` groups.
// Re-runs on every page change, and picks up sections that appear later (blocks loaded from the API).
function useReveal(pathname) {
  useEffect(() => {
    const hasIO = 'IntersectionObserver' in window;
    const io = hasIO && new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    const seen = new WeakSet();
    const scan = () => {
      document.querySelectorAll('.stagger').forEach((group) => {
        Array.from(group.children).forEach((child, i) => child.style.setProperty('--i', i));
      });
      document.querySelectorAll('.reveal:not(.in-view), .stagger:not(.in-view)').forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        if (io) io.observe(el);
        else el.classList.add('in-view');
      });
    };
    scan();
    let raf = 0;
    const mo = new MutationObserver(() => {
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; scan(); });
    });
    mo.observe(document.getElementById('root') || document.body, { childList: true, subtree: true });
    return () => {
      mo.disconnect();
      if (io) io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [pathname]);
}

// Scroll progress bar + compact header once the page is scrolled.
function useScrollChrome() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const bar = document.getElementById('scroll-progress');
    let raf = 0;
    const update = () => {
      raf = 0;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const k = h > 0 ? window.scrollY / h : 0;
      if (bar) bar.style.transform = `scaleX(${k})`;
      setScrolled(window.scrollY > 12);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return scrolled;
}

export default function Layout() {
  const { c, links } = useContent();
  // Custom pages marked "show in menu" go before Contact.
  const custom = (c.navPages || []).map((p) => ({ to: `/${p.slug}`, label: p.label }));
  const MENU = [...NAV.slice(0, -1), ...custom, NAV[NAV.length - 1]];
  const PHONE_HREF = links.phoneHref;
  const PHONE_LABEL = c.business.phoneLabel;
  const WHATSAPP_HREF = links.whatsappHref;
  const EMAIL = c.business.email;
  const ADDRESS = c.business.address;
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useReveal(pathname);
  const scrolled = useScrollChrome();

  // New page: start at the top and close the mobile menu.
  useEffect(() => {
    window.scrollTo(0, 0);
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <div id="scroll-progress" className="scroll-progress" aria-hidden="true" />
      <header className={`nav${scrolled ? ' scrolled' : ''}`}>
        <div className="wrap nav-inner">
          <Link className="brand" to="/" aria-label="Byjo by Biro Power, home">
            <img className="brand-logo" src="/images/byjo-logo.webp" width="640" height="433" alt="Byjo" />
          </Link>
          <nav className="nav-links" aria-label="Main">
            {MENU.map((item) => (
              <NavLink key={item.to} to={item.to}>{item.label}</NavLink>
            ))}
          </nav>
          <a className="btn btn-primary nav-call" href={PHONE_HREF}>Call for price</a>
          <button
            type="button"
            className={`menu-btn${menuOpen ? ' open' : ''}`}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span /><span />
          </button>
        </div>
        <div id="mobile-menu" className={`mobile-menu${menuOpen ? ' open' : ''}`} hidden={!menuOpen}>
          <nav aria-label="Mobile">
            <NavLink to="/" end>Home</NavLink>
            {MENU.map((item) => (
              <NavLink key={item.to} to={item.to}>{item.label}</NavLink>
            ))}
          </nav>
          <a className="btn btn-primary" href={PHONE_HREF}>Call {PHONE_LABEL}</a>
        </div>
      </header>

      <SeoExtras />
      {inPreview() && (
        <div className="preview-bar" role="status">
          <span><b>Preview</b> · You are seeing unpublished changes. Visitors still see the live website.</span>
          <button type="button" onClick={exitPreview}>Exit preview</button>
        </div>
      )}
      <main id="main" key={pathname} className="page-enter">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="wrap">
          <div className="footer-grid">
            <div>
              <Link className="brand" to="/" aria-label="Byjo by Biro Power, home">
                <img className="brand-logo brand-logo-lg" src="/images/byjo-logo-light.webp" width="640" height="433" alt="Byjo" loading="lazy" />
                <span className="brand-sub">by Biro<br />Power</span>
              </Link>
              <p className="footer-tag">{c.business.footerTagline}</p>
            </div>
            <div>
              <h4>Pages</h4>
              <ul>
                {MENU.map((item) => (
                  <li key={item.to}><Link to={item.to}>{item.label}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <h4>Contact</h4>
              <ul>
                <li><a href={PHONE_HREF}>{PHONE_LABEL}</a></li>
                <li><a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
                <li>{ADDRESS}</li>
              </ul>
            </div>
          </div>
          <div className="foot">
            <div>© {new Date().getFullYear()} {c.business.companyName} · CIN {c.business.cin} · {c.business.brand} is a trademark of Biro Power.</div>
            <div className="made-by">
              Made with <span className="heart" role="img" aria-label="love">❤️</span> by{' '}
              <a href="https://kynyx.com" target="_blank" rel="noopener">Kynyx</a>
            </div>
          </div>
        </div>
      </footer>

      <a
        className="wa-fab"
        href={WHATSAPP_HREF}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Biro Power on WhatsApp"
      >
        <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
          <path fill="currentColor" d="M16.04 3C9.4 3 4 8.36 4 14.97c0 2.11.56 4.17 1.62 5.99L4 29l8.27-1.6a12.1 12.1 0 0 0 3.77.6C22.68 28 28 22.64 28 16.03 28 9.42 22.68 3 16.04 3Zm0 22.9c-1.2 0-2.39-.2-3.5-.6l-.25-.09-4.9.95.98-4.73-.16-.26a9.84 9.84 0 0 1-1.5-5.2c0-5.46 4.45-9.9 9.92-9.9 5.47 0 9.92 4.44 9.92 9.9 0 5.48-4.45 9.93-9.51 9.93Zm5.44-7.4c-.3-.15-1.76-.86-2.03-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.47a9 9 0 0 1-1.66-2.06c-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.38-.02-.53-.08-.15-.67-1.6-.92-2.2-.24-.57-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.48.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.08 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.28-.2-.58-.35Z" />
        </svg>
        <span className="wa-label">WhatsApp</span>
      </a>

      <div className="callbar" role="navigation" aria-label="Quick contact">
        <a className="btn btn-primary" href={PHONE_HREF}>Call for price</a>
        <Link className="btn btn-glass" to="/contact">Book demo</Link>
      </div>
    </>
  );
}
