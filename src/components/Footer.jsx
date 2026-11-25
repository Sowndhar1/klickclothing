import { useBag } from '../context/BagContext';
import { Link } from '../context/RouterContext';

export default function Footer() {
  const { totalCount, openBag } = useBag();

  return (
    <footer className="site-footer">
      <div className="site-footer__grid">
        <div className="site-footer__brand">
          <Link to="/" className="site-footer__logo">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M4 3h4v8.2L15.8 3H21l-8.4 8.7L21 21h-5.3L8 12.6V21H4V3z" />
            </svg>
            <span>klickclothing</span>
          </Link>
          <p className="site-footer__copy">
            Architectural streetwear and modular seasonal silhouettes. Styled head to toe with zero visual noise.
          </p>
        </div>

        <div className="site-footer__col">
          <h3>Explore</h3>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/runway">Try the Look · Runway</Link></li>
            <li><Link to="/#collection">Collection</Link></li>
            <li><Link to="/about">About Us</Link></li>
          </ul>
        </div>

        <div className="site-footer__col">
          <h3>Seasonal Edits</h3>
          <ul>
            <li><Link to="/runway?look=1">01 · The City Edit</Link></li>
            <li><Link to="/runway?look=2">02 · Fresh Fit</Link></li>
            <li><Link to="/runway?look=3">03 · Seasonal Layering</Link></li>
            <li><Link to="/runway?look=6">06 · Every Season</Link></li>
          </ul>
        </div>

        <div className="site-footer__col">
          <h3>Shortlist</h3>
          <ul>
            <li>
              <button type="button" onClick={openBag}>
                Open Styling Bag (<span data-cart-count>{totalCount}</span>)
              </button>
            </li>
            <li>
              <Link to="/about#materials">Fabric &amp; Craft Specs</Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="site-footer__bottom">
        <span>© 2026 klickclothing. All rights reserved.</span>
        <span>Local shortlist preview · No live checkout</span>
      </div>
    </footer>
  );
}
