import { useCallback, useEffect, useState } from 'react'
import { ArrowRight, CalendarDays, MapPin, Ticket, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatEventDate, formatMoney } from '../utils/format.js'
import api, { apiErrorMessage } from '../services/api.js'

function MyBookingsPage() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancelTarget, setCancelTarget] = useState(null)
  const [cancelling, setCancelling] = useState(false)

  const refresh = useCallback(async () => {
    try {
      const { data } = await api.get('/bookings/me')
      setBookings(data.data.bookings)
    } catch (reason) {
      setError(apiErrorMessage(reason, 'Your bookings could not be loaded.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    api.get('/bookings/me')
      .then(({ data }) => { if (active) setBookings(data.data.bookings) })
      .catch((reason) => { if (active) setError(apiErrorMessage(reason, 'Your bookings could not be loaded.')) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const confirmed = bookings.filter((booking) => booking.status === 'CONFIRMED')
  const upcoming = confirmed.filter((booking) => booking.eventId && new Date(booking.eventId.dateTime) > new Date())
  const tickets = confirmed.reduce((sum, booking) => sum + booking.tickets, 0)

  function retryLoading() {
    setLoading(true)
    setError('')
    refresh()
  }

  async function confirmCancellation() {
    if (!cancelTarget) return
    setCancelling(true)
    setError('')
    try {
      await api.post(`/bookings/${cancelTarget._id}/cancel`)
      setCancelTarget(null)
      await refresh()
    } catch (reason) {
      setError(apiErrorMessage(reason, 'The booking could not be cancelled.'))
    } finally {
      setCancelling(false)
    }
  }

  return (
    <main className="page-container bookings-page">
      <div className="eyebrow section-eyebrow">YOUR VYBE</div><div className="page-title-row"><div><h1 className="page-title">Good plans, <em>kept.</em></h1><p className="page-intro">All your nights out, right here.</p></div></div>
      <div className="stats-row"><div className="stat-card"><span>Upcoming events</span><strong>{upcoming.length}</strong></div><div className="stat-card"><span>Confirmed tickets</span><strong>{tickets}</strong></div><div className="stat-card"><span>Cancelled bookings</span><strong>{bookings.filter((booking) => booking.status === 'CANCELLED').length}</strong></div></div>
      {error && <p className="form-error" role="alert">{error} <button className="text-link" onClick={retryLoading}>Try again</button></p>}
      {loading ? <div className="event-skeleton bookings-skeleton" /> : bookings.length ? <div className="booking-list">{bookings.map((booking) => {
        const event = booking.eventId
        const canCancel = booking.status === 'CONFIRMED' && event && new Date(event.dateTime) > new Date()
        return <article className="booking-row" key={booking._id}>
          <div className="booking-thumb" style={event?.image ? { backgroundImage: `url(${event.image})` } : undefined} />
          <div className="booking-info"><div className="booking-title-line"><h2>{event?.name || 'Event no longer available'}</h2><span className={`status-pill ${booking.status.toLowerCase()}`}>{booking.status}</span></div>
            {event && <><span><MapPin size={14} />{event.venue}</span><span><CalendarDays size={14} />{formatEventDate(event.dateTime)}</span></>}
            <small>Booking reference · {booking.bookingRef}</small>
          </div>
          <div className="booking-amount"><span><Ticket size={14} /> {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}</span><strong>{formatMoney(booking.totalPrice)}</strong>{canCancel && <button className="cancel-link" onClick={() => setCancelTarget(booking)}>Cancel booking</button>}</div>
        </article>
      })}</div> : <div className="empty-state"><Ticket size={24} /><h3>No bookings yet.</h3><p>Your next favorite memory is out there.</p><Link className="text-link" to="/events">Explore events <ArrowRight size={16} /></Link></div>}
      {cancelTarget && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !cancelling) setCancelTarget(null) }}><section className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="cancel-title"><button className="modal-close" aria-label="Close dialog" onClick={() => setCancelTarget(null)} disabled={cancelling}><X size={18} /></button><div className="eyebrow section-eyebrow">CHANGE OF PLANS?</div><h2 id="cancel-title">Cancel this booking?</h2><p>Your {cancelTarget.tickets} {cancelTarget.tickets === 1 ? 'ticket' : 'tickets'} will be returned to the event.</p><div className="modal-actions"><button className="button button-quiet" onClick={() => setCancelTarget(null)} disabled={cancelling}>Keep booking</button><button className="button button-dark" onClick={confirmCancellation} disabled={cancelling}>{cancelling ? 'Cancelling…' : 'Yes, cancel'} <ArrowRight size={15} /></button></div></section></div>}
    </main>
  )
}

export default MyBookingsPage
