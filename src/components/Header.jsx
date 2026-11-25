import { useBag } from '../context/BagContext';
import { Link, useRouter } from '../context/RouterContext';

export default function Header() {
  const { totalCount, openBag } = useBag();
  const { pathname } = useRouter();

  return (
    <header
      className={`site-header shopify-section-group-header-group${
        pathname === '/runway' ? ' site-header--static' : ''
      }`}
    >
      <Link to="/" className="brand" aria-label="klickclothing Home">
        <svg className="brand-mark" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M4 3h4v8.2L15.8 3H21l-8.4 8.7L21 21h-5.3L8 12.6V21H4V3z" />
        </svg>
        <span className="brand-wordmark">klickclothing</span>
      </Link>
      <nav aria-label="Main navigation">
        <Link to="/" aria-current={pathname === '/' ? 'page' : undefined}>
          Home
        </Link>
        <Link to="/runway" aria-current={pathname === '/runway' ? 'page' : undefined}>
          Runway
        </Link>
        <Link to="/#collection">Collection</Link>
        <Link to="/about" aria-current={pathname === '/about' ? 'page' : undefined}>
          About
        </Link>
      </nav>
      <button id="open-bag" type="button" aria-label="Open styling bag" onClick={openBag}>
        <svg width="22" height="24" viewBox="0 0 24 26" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
          <path d="M4 8h16l1 16H3L4 8zM8 8V6a4 4 0 0 1 8 0v2" />
        </svg>
        <span data-cart-count>{totalCount}</span>
      </button>
    </header>
  );
}
