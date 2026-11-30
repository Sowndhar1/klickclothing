import { useBag } from '../context/BagContext';
import { useSite } from '../context/SiteContext';
import { Link } from '../context/RouterContext';

export default function Footer() {
  const { totalCount, openBag } = useBag();
  const { site } = useSite();

  const looks = site.catalog.looks;
  const featuredEdits = [0, 1, 2, Math.max(0, looks.length - 1)]
    .filter((idx, i, arr) => looks[idx] && arr.indexOf(idx) === i);

  return (
    <footer className="site-footer">
      <div className="site-footer__grid">
        <div className="site-footer__brand">
          <Link to="/" className="site-footer__logo">
            <img
              className="brand-mark"
              src={site.brand.logo}
              alt=""
              width={52}
              height={24}
              draggable={false}
            />
            <span>{site.brand.wordmark}</span>
          </Link>
          <p className="site-footer__copy">{site.brand.footerCopy}</p>
        </div>

        <div className="site-footer__col">
          <h3>Explore</h3>
          <ul>
            <li><Link to="/">{site.nav.homeLabel}</Link></li>
            <li><Link to="/looks">Try the Look · {site.nav.runwayLabel}</Link></li>
            <li><Link to="/custom">Custom T-Shirt Studio</Link></li>
            <li><Link to="/#collection">{site.nav.collectionLabel}</Link></li>
            <li><Link to="/about">{site.nav.aboutLabel}</Link></li>
            <li><Link to="/admin">{site.nav.adminLabel} Studio</Link></li>
          </ul>
        </div>

        <div className="site-footer__col">
          <h3>Seasonal Edits</h3>
          <ul>
            {featuredEdits.map((idx) => {
              const l = looks[idx];
              return (
                <li key={l.key}>
                  <Link to={`/looks?look=${idx + 1}`}>
                    {String(idx + 1).padStart(2, '0')} · {l.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="site-footer__col">
          <h3>Contact &amp; Shortlist</h3>
          <ul>
            {(site.brand.phones || []).map((phone) => (
              <li key={phone}>
                <a href={`tel:${phone.replace(/[^+\d]/g, '')}`}>{phone}</a>
              </li>
            ))}
            <li>
              <Link to="/about#find-us">{site.brand.shortAddress}</Link>
            </li>
            <li>
              <button type="button" onClick={openBag}>
                Open Styling Bag (<span data-cart-count>{totalCount}</span>)
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div className="site-footer__bottom">
        <span>{site.brand.copyright}</span>
        <span>{site.brand.footerNote}</span>
      </div>
    </footer>
  );
}
