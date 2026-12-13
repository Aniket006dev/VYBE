import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Plus, Search, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatEventDate, formatMoney } from '../../utils/format.js'
import api, { apiErrorMessage } from '../../services/api.js'

function statusFor(event) {
  if (new Date(event.dateTime) <= new Date()) return ['Past', 'past']
  if (event.availableSeats < 1) return ['Sold out', 'cancelled']
  return ['Upcoming', 'confirmed']
}

function AdminEventsPage() {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [result, setResult] = useState({ events: [], pagination: { total: 0, pages: 0 } })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  const [seatTarget, setSeatTarget] = useState(null)
  const [seatCount, setSeatCount] = useState('')
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)

  useEffect(() => {
    let active = true
    api.get('/admin/events', { params: { q: query || undefined, status: status || undefined, page, limit: 12 } })
      .then(({ data }) => { if (active) setResult(data.data) })
      .catch((reason) => { if (active) setError(apiErrorMessage(reason, 'Events could not be loaded.')) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [query, status, page, retry])

  async function addSeats() {
    if (!seatTarget || !Number.isInteger(Number(seatCount)) || Number(seatCount) < 1) return
    setSaving(true); setError('')
    try {
      await api.post(`/events/${seatTarget._id}/add-seats`, { seats: Number(seatCount) })
      setSeatTarget(null); setSeatCount(''); setLoading(true); setRetry((value) => value + 1)
    } catch (reason) {
      setError(apiErrorMessage(reason, 'Seats could not be added.'))
    } finally { setSaving(false) }
  }

  async function deleteEvent() {
    if (!deleteTarget) return
    setSaving(true); setError('')
    try {
      await api.delete(`/events/${deleteTarget._id}`)
      setDeleteTarget(null); setLoading(true); setRetry((value) => value + 1)
    } catch (reason) {
      setError(apiErrorMessage(reason, 'This event could not be deleted.'))
    } finally { setSaving(false) }
  }

  function setFilter(setter, value) {
    setLoading(true); setError(''); setter(value); setPage(1)
  }

  return (
    <main className="admin-content">
      <div className="admin-page-heading"><div><div className="eyebrow section-eyebrow">THE LINEUP</div><h1>Your <em>events.</em></h1><p>{loading ? 'Loading events...' : `${result.pagination.total} events in your studio`}</p></div><Link className="button button-dark" to="/admin/events/create"><Plus size={16} /> Create event</Link></div>
      <div className="admin-toolbar"><label className="admin-search"><Search size={16} /><input value={query} onChange={(event) => setFilter(setQuery, event.target.value)} placeholder="Search by name, venue, or code" /></label><select value={status} onChange={(event) => setFilter(setStatus, event.target.value)} aria-label="Filter event status"><option value="">All statuses</option><option value="UPCOMING">Upcoming</option><option value="SOLD_OUT">Sold out</option><option value="PAST">Past</option></select></div>
      {error && <div className="admin-error" role="alert">{error} <button onClick={() => { setError(''); setLoading(true); setRetry((value) => value + 1) }}>Try again</button></div>}
      <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Event</th><th>Category & venue</th><th>Date</th><th>Price</th><th>Seats</th><th>Status</th><th>Actions</th></tr></thead><tbody>
        {!loading && result.events.map((event) => { const [label, tone] = statusFor(event); return <tr key={event._id}><td><strong>{event.name}</strong><small>{event.eventCode}</small></td><td>{event.category}<small>{event.venue}</small></td><td>{formatEventDate(event.dateTime, { month: 'short', day: 'numeric', year: 'numeric' })}</td><td>{formatMoney(event.ticketPrice)}</td><td>{event.availableSeats} / {event.totalSeats}</td><td><span className={`status-pill ${tone}`}>{label}</span></td><td><div className="table-actions"><Link to={`/admin/events/${event._id}/edit`}>Edit</Link><button onClick={() => { setSeatTarget(event); setSeatCount('') }}>Add seats</button><button className="table-delete" onClick={() => setDeleteTarget(event)}>Delete</button></div></td></tr> })}
        {loading && <tr><td colSpan="7" className="table-message">Loading your events...</td></tr>}
        {!loading && !result.events.length && <tr><td colSpan="7" className="table-message">No events found. Create your first event to get started.</td></tr>}
      </tbody></table></div>
      {result.pagination.pages > 1 && <nav className="pagination admin-pagination"><button disabled={page <= 1 || loading} onClick={() => { setLoading(true); setPage((value) => value - 1) }}><ArrowLeft size={15} /> Previous</button><span>Page {page} of {result.pagination.pages}</span><button disabled={page >= result.pagination.pages || loading} onClick={() => { setLoading(true); setPage((value) => value + 1) }}>Next <ArrowRight size={15} /></button></nav>}
      {seatTarget && <div className="modal-backdrop" role="presentation"><section className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="seats-title"><button className="modal-close" onClick={() => setSeatTarget(null)} aria-label="Close dialog"><X size={18} /></button><div className="eyebrow section-eyebrow">GROW THE ROOM</div><h2 id="seats-title">Add seats</h2><p>{seatTarget.name} currently has {seatTarget.availableSeats} of {seatTarget.totalSeats} seats available. New seats will be added to the total and available count.</p><label className="modal-input-label">Number of seats<input type="number" min="1" max="1000000" value={seatCount} onChange={(event) => setSeatCount(event.target.value)} autoFocus /></label>{error && <p className="form-error" role="alert">{error}</p>}<div className="modal-actions"><button className="button button-quiet" onClick={() => setSeatTarget(null)} disabled={saving}>Cancel</button><button className="button button-dark" onClick={addSeats} disabled={saving || !seatCount}>{saving ? 'Saving...' : 'Add seats'} <ArrowRight size={15} /></button></div></section></div>}
      {deleteTarget && <div className="modal-backdrop" role="presentation"><section className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="delete-title"><button className="modal-close" onClick={() => setDeleteTarget(null)} aria-label="Close dialog"><X size={18} /></button><div className="eyebrow section-eyebrow">REMOVE FROM THE LINEUP</div><h2 id="delete-title">Delete this event?</h2><p>{deleteTarget.name} will be removed. Events with active bookings cannot be deleted.</p>{error && <p className="form-error" role="alert">{error}</p>}<div className="modal-actions"><button className="button button-quiet" onClick={() => setDeleteTarget(null)} disabled={saving}>Keep event</button><button className="button button-danger" onClick={deleteEvent} disabled={saving}>{saving ? 'Deleting...' : 'Delete event'}</button></div></section></div>}
    </main>
  )
}

export default AdminEventsPage
