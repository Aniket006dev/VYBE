import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Search } from 'lucide-react'
import { formatEventDate, formatMoney } from '../../utils/format.js'
import api, { apiErrorMessage } from '../../services/api.js'

function AdminBookingsPage() {
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [result, setResult] = useState({ bookings: [], pagination: { total: 0, pages: 0 } })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query.trim()), 300)
    return () => window.clearTimeout(timer)
  }, [query])

  useEffect(() => {
    let active = true
    const params = { page, limit: 15 }
    if (debouncedQuery) params.q = debouncedQuery
    if (status) params.status = status
    api.get('/admin/bookings', { params })
      .then(({ data }) => { if (active) setResult(data.data) })
      .catch((reason) => { if (active) setError(apiErrorMessage(reason, 'Bookings could not be loaded.')) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [debouncedQuery, status, page])

  function setFilter(setter, value) {
    setLoading(true); setError(''); setter(value); setPage(1)
  }

  return (
    <main className="admin-content">
      <div className="admin-page-heading"><div><div className="eyebrow section-eyebrow">THE GUEST LIST</div><h1>Every <em>booking.</em></h1><p>{loading ? 'Loading bookings...' : `${result.pagination.total} bookings across your events`}</p></div></div>
      <div className="admin-toolbar"><label className="admin-search"><Search size={16} /><input value={query} onChange={(event) => setFilter(setQuery, event.target.value)} placeholder="Search reference, guest, or event" /></label><select value={status} onChange={(event) => setFilter(setStatus, event.target.value)} aria-label="Filter booking status"><option value="">All statuses</option><option value="CONFIRMED">Confirmed</option><option value="CANCELLED">Cancelled</option></select></div>
      {error && <div className="admin-error" role="alert">{error}</div>}
      <div className="admin-table-wrap"><table className="admin-table admin-bookings-table"><thead><tr><th>Guest</th><th>Event</th><th>Booking reference</th><th>Date</th><th>Tickets</th><th>Total</th><th>Status</th></tr></thead><tbody>
        {!loading && result.bookings.map((booking) => <tr key={booking._id}><td><strong>{booking.user?.fullName || 'Guest'}</strong><small>{booking.user?.email}</small></td><td><strong>{booking.event?.name || 'Event unavailable'}</strong><small>{booking.event?.venue}</small></td><td>{booking.bookingRef}</td><td>{formatEventDate(booking.bookingDate, { month: 'short', day: 'numeric', year: 'numeric' })}</td><td>{booking.tickets}</td><td>{formatMoney(booking.totalPrice)}</td><td><span className={`status-pill ${booking.status.toLowerCase()}`}>{booking.status}</span></td></tr>)}
        {loading && <tr><td colSpan="7" className="table-message">Loading bookings...</td></tr>}
        {!loading && !result.bookings.length && <tr><td colSpan="7" className="table-message">No bookings match this search.</td></tr>}
      </tbody></table></div>
      {result.pagination.pages > 1 && <nav className="pagination admin-pagination"><button disabled={page <= 1 || loading} onClick={() => { setLoading(true); setPage((value) => value - 1) }}><ArrowLeft size={15} /> Previous</button><span>Page {page} of {result.pagination.pages}</span><button disabled={page >= result.pagination.pages || loading} onClick={() => { setLoading(true); setPage((value) => value + 1) }}>Next <ArrowRight size={15} /></button></nav>}
    </main>
  )
}

export default AdminBookingsPage
