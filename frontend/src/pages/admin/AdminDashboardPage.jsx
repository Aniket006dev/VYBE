import { useEffect, useState } from 'react'
import { ArrowRight, CalendarDays, ChartNoAxesCombined, Ticket, Users, WalletCards } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatMoney } from '../../utils/format.js'
import api, { apiErrorMessage } from '../../services/api.js'

const metrics = [
  { key: 'totalEvents', label: 'Total events', icon: CalendarDays, format: (value) => value },
  { key: 'upcomingEvents', label: 'Upcoming events', icon: ChartNoAxesCombined, format: (value) => value },
  { key: 'confirmedBookings', label: 'Confirmed bookings', icon: Users, format: (value) => value },
  { key: 'ticketsSold', label: 'Tickets sold', icon: Ticket, format: (value) => value },
  { key: 'totalAvailableSeats', label: 'Available seats', icon: WalletCards, format: (value) => value },
]

function getISTGreeting() {
  const hour = Number(new Intl.DateTimeFormat('en-IN', {
    hour: '2-digit',
    hourCycle: 'h23',
    timeZone: 'Asia/Kolkata',
  }).format(new Date()))

  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  if (hour < 21) return 'Good evening'
  return 'Hello'
}

function AdminDashboardPage() {
  const [overview, setOverview] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [greeting, setGreeting] = useState(getISTGreeting)

  useEffect(() => {
    const timer = window.setInterval(() => setGreeting(getISTGreeting()), 60_000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    let active = true
    api.get('/admin/overview')
      .then(({ data }) => { if (active) setOverview(data.data) })
      .catch((reason) => { if (active) setError(apiErrorMessage(reason, 'Dashboard data could not be loaded.')) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  return (
    <main className="admin-content">
      <div className="admin-page-heading"><div><div className="eyebrow section-eyebrow">A CLEAR VIEW OF WHAT'S ON</div><h1>{greeting}, <em>admin.</em></h1><p>Here's how your events are doing.</p></div><Link className="button button-dark" to="/admin/events/create">Create an event <ArrowRight size={15} /></Link></div>
      {error && <div className="admin-error" role="alert">{error}</div>}
      <section className="admin-metrics" aria-label="Event business overview">{metrics.map(({ key, label, icon: Icon, format }) => <article className="metric-card" key={key}><div className="metric-icon"><Icon size={17} /></div><span>{label}</span><strong>{loading ? '—' : format(overview?.[key] || 0)}</strong></article>)}</section>
      <section className="admin-revenue-card"><div><span className="admin-eyebrow">CONFIRMED BOOKING VALUE</span><strong>{loading ? '—' : formatMoney(overview?.confirmedBookingValue || 0)}</strong><p>Value of active confirmed tickets.</p></div><div className="revenue-mark">✳</div></section>
      <div className="admin-quick-links"><Link to="/admin/events"><span><CalendarDays size={18} /> Manage your events</span><ArrowRight size={16} /></Link><Link to="/admin/bookings"><span><Ticket size={18} /> See all bookings</span><ArrowRight size={16} /></Link></div>
    </main>
  )
}

export default AdminDashboardPage
