import Link from 'next/link';
import { useCart } from '../context/cart-context';

export default ({ currentUser }) => {
  const { totalItems } = useCart();

  const links = [
    !currentUser && { label: 'Sign Up', href: '/auth/signup' },
    !currentUser && { label: 'Sign In', href: '/auth/signin' },
    currentUser && { label: 'My Orders', href: '/orders' },
    currentUser && currentUser.isAdmin && {
      label: 'Payments',
      href: '/admin/payments',
    },
    currentUser && currentUser.isAdmin && {
      label: 'New Product',
      href: '/products/new',
    },
    currentUser && { label: 'Sign Out', href: '/auth/signout' },
  ]
    .filter((linkConfig) => linkConfig)
    .map(({ label, href }) => {
      return (
        <li key={href} className="nav-item">
          <Link href={href}>
            <a className="nav-link">{label}</a>
          </Link>
        </li>
      );
    });

  return (
    <nav className="navbar navbar-light bg-light">
      <Link href="/">
        <a className="navbar-brand">BakersCrafts</a>
      </Link>

      <div className="d-flex justify-content-end">
        <ul className="nav d-flex align-items-center">
          {currentUser && (
            <li className="nav-item">
              <Link href="/cart">
                <a className="nav-link">
                  Cart{' '}
                  {totalItems > 0 && (
                    <span className="badge badge-pill badge-primary">{totalItems}</span>
                  )}
                </a>
              </Link>
            </li>
          )}
          {links}
        </ul>
      </div>
    </nav>
  );
};
