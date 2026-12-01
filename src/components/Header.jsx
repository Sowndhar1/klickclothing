import { useEffect, useState } from 'react';
import { useBag } from '../context/BagContext';
import { useSite } from '../context/SiteContext';
import { Link, useRouter } from '../context/RouterContext';

const THEME_KEY = 'klikclothing-theme-v2';

const MARQUEE_ITEMS = [
  '100% DIRECT FACTORY GUARANTEE — TIRUPPUR DISPATCH IN 24 HOURS',
  '240 GSM OVERSIZED ACID-WASH & MINERAL DYES',
  'MEN, WOMEN & KIDS CAPSULES READY STOCK',
  'CUSTOM T-SHIRT STUDIO — FRONT & BACK LIVE PRINT',
  'WHOLESALE PACKS & GARMENT JOB WORK',
];

export default function Header() {
  const { totalCount, openBag } = useBag();
  const { site } = useSite();
  const { pathname } = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'mono' ? 'mono' : 'warm';
    } catch {
      return 'warm';
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'mono') root.setAttribute('data-theme', 'mono');
    else root.removeAttribute('data-theme');
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {}
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', '#FFFFFF');
  }, [theme]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const nextTheme = theme === 'mono' ? 'warm' : 'mono';

  return (
    <>
      <header
        className={`site-header shopify-section-group-header-group${
          pathname === '/looks' ? ' site-header--static' : ''
        }${scrolled ? ' is-scrolled' : ''}`}
      >
        <Link to="/" className="brand" aria-label={`${site.brand.wordmark} Home`}>
          <img
            className="brand-mark"
            src={site.brand.logo}
            alt=""
            width={64}
            height={29}
            draggable={false}
          />
          <span className="brand-wordmark">{site.brand.wordmark}</span>
        </Link>
        <nav aria-label="Main navigation">
          <Link to="/" aria-current={pathname === '/' ? 'page' : undefined}>
            {site.nav.homeLabel}
          </Link>
          <Link to="/looks" aria-current={pathname === '/looks' ? 'page' : undefined}>
            {site.nav.runwayLabel}
          </Link>
          <Link to="/custom" aria-current={pathname === '/custom' ? 'page' : undefined}>
            Custom
          </Link>
          <Link to="/#collection">{site.nav.collectionLabel}</Link>
          <Link to="/about" aria-current={pathname === '/about' ? 'page' : undefined}>
            {site.nav.aboutLabel}
          </Link>
          <Link to="/admin" aria-current={pathname === '/admin' ? 'page' : undefined}>
            {site.nav.adminLabel}
          </Link>
        </nav>
        <div className="header-actions">
          <button
            type="button"
            className="theme-toggle"
            onClick={() => setTheme(nextTheme)}
            aria-label={`Switch to ${nextTheme === 'mono' ? 'White & Black theme' : 'Cobalt & Gold theme'}`}
            title={`Switch to ${nextTheme === 'mono' ? 'White & Black theme' : 'Cobalt & Gold theme'}`}
          >
            <span
              className={`theme-toggle__swatch theme-toggle__swatch--${theme === 'mono' ? 'warm' : 'mono'}`}
              aria-hidden="true"
            />
            <span className="theme-toggle__label">
              {theme === 'mono' ? 'B&W' : 'Cobalt'}
            </span>
          </button>
          <button id="open-bag" type="button" aria-label="Open styling bag" onClick={openBag}>
            <svg width="22" height="24" viewBox="0 0 24 26" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
              <path d="M4 8h16l1 16H3L4 8zM8 8V6a4 4 0 0 1 8 0v2" />
            </svg>
            <span data-cart-count className={totalCount > 0 ? 'has-items' : ''}>
              {totalCount}
            </span>
          </button>
        </div>
      </header>
      <div className="site-marquee" aria-label="Klikclothing highlights">
        <div className="site-marquee__track">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((txt, idx) => (
            <span key={idx} className="site-marquee__item">
              {txt}
              <span className="site-marquee__dot" aria-hidden="true" />
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
