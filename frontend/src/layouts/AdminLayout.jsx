import { useState } from 'react'
import { CalendarDays, ChevronRight, LayoutDashboard, LogOut, Menu, Plus, Ticket, X } from 'lucide-react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'

const items = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Events', to: '/admin/events', icon: CalendarDays, end: true },
  { label: 'Create event', to: '/admin/events/create', icon: Plus },
  { label: 'Bookings', to: '/admin/bookings', icon: Ticket },
]

function AdminLayout() {
  const [open, setOpen] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function signOut() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="admin-shell">
      <button className="admin-mobile-toggle" onClick={() => setOpen(!open)} aria-label={open ? 'Close admin menu' : 'Open admin menu'}>{open ? <X size={19} /> : <Menu size={19} />}</button>
      <aside className={open ? 'admin-sidebar admin-sidebar-open' : 'admin-sidebar'}>
        <Link to="/admin" className="admin-brand"><span className="brand-mark">v</span><span>vybe<span className="brand-period">.</span></span><small>STUDIO</small></Link>
        <div className="admin-nav-label">MANAGE</div>
        <nav className="admin-nav" aria-label="Admin navigation">
          {items.map(({ label, to, icon: Icon, end }) => <NavLink key={label} to={to} end={end} onClick={() => setOpen(false)}><Icon size={17} /><span>{label}</span>{label === 'Create event' && <ChevronRight size={14} className="nav-chevron" />}</NavLink>)}
        </nav>
        <div className="admin-sidebar-bottom"><div className="admin-user"><div className="admin-avatar">{user?.fullName?.slice(0, 1).toUpperCase()}</div><div><strong>{user?.fullName}</strong><span>Administrator</span></div></div><button className="admin-logout" onClick={signOut}><LogOut size={16} /> Log out</button></div>
      </aside>
      {open && <button className="admin-scrim" aria-label="Close admin menu" onClick={() => setOpen(false)} />}
      <div className="admin-main"><header className="admin-topbar"><div><span>VYBE STUDIO</span><strong>Event operations</strong></div><Link to="/" className="view-site-link">View public site <ChevronRight size={14} /></Link></header><Outlet /></div>
    </div>
  )
}

export default AdminLayout
