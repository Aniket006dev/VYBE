import { useState } from 'react'
import { ArrowRight, Menu, X } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'

function SiteLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { user } = useAuth()
  const closeMenu = () => setMenuOpen(false)

  return (
    <div className="site-shell">
      <header className="topbar">
        <Link className="wordmark" to="/" aria-label="VYBE home" onClick={closeMenu}><span className="brand-mark">v</span>vybe<span className="brand-period">.</span></Link>
        <nav className={menuOpen ? 'nav-links nav-open' : 'nav-links'} aria-label="Main navigation">
          <NavLink to="/events" onClick={closeMenu}>Discover</NavLink>
          <Link to="/events" onClick={closeMenu}>Categories</Link>
          <Link to="/#how-it-works" onClick={closeMenu}>How it works</Link>
        </nav>
        <div className="nav-actions">
          {user ? <>
            <Link className="login-link" to="/my-bookings">My bookings</Link>
            {user.role === 'ADMIN' && <Link className="login-link" to="/admin">Studio</Link>}
            <Link className="button button-dark nav-cta" to="/profile">{user.fullName.split(' ')[0]} <ArrowRight size={15} /></Link>
          </> : <>
            <Link className="login-link" to="/login">Log in</Link>
            <Link className="button button-dark nav-cta" to="/register">Get started <ArrowRight size={15} /></Link>
          </>}
        </div>
        <button className="menu-toggle" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
      </header>
      <Outlet />
      <footer className="footer">
        <Link className="wordmark" to="/"><span className="brand-mark">v</span>vybe<span className="brand-period">.</span></Link>
        <span>More life, less maybe.</span>
        <div className="footer-links"><Link to="/events">Discover</Link>{user ? <Link to="/my-bookings">My bookings</Link> : <Link to="/register">Join VYBE</Link>}<Link to="/login">Log in</Link></div>
        <span className="copyright">© 2026 VYBE</span>
      </footer>
    </div>
  )
}

export default SiteLayout
