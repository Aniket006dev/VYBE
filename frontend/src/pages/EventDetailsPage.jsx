import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, CalendarDays, CheckCircle2, MapPin, Minus, Plus, Ticket } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'
import { formatEventDate, formatMoney } from '../utils/format.js'
import api, { apiErrorMessage } from '../services/api.js'

function EventDetailsPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const [event, setEvent] = useState(null)
  const [loadedId, setLoadedId] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [loading, setLoading] = useState(true)
  const [booking, setBooking] = useState(false)
  const [confirmation, setConfirmation] = useState(null)
  const [error, setError] = useState('')

  const loadEvent = useCallback(async () => {
    try {
      const { data } = await api.get(`/events/${id}`)
      setEvent(data.data.event)
      setLoadedId(id)
      setQuantity((value) => Math.max(1, Math.min(value, data.data.event.availableSeats || 1)))
    } catch (reason) {
      setError(apiErrorMessage(reason, 'This event could not be loaded.'))
      setLoadedId(id)
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    let active = true
    api.get(`/events/${id}`)
      .then(({ data }) => {
        if (!active) return
        setEvent(data.data.event)
        setLoadedId(id)
        setQuantity((value) => Math.max(1, Math.min(value, data.data.event.availableSeats || 1)))
      })
      .catch((reason) => {
        if (!active) return
        setError(apiErrorMessage(reason, 'This event could not be loaded.'))
        setLoadedId(id)
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [id])

  async function bookTickets() {
    setBooking(true)
    setError('')
    try {
      const { data } = await api.post(`/events/${id}/book`, { tickets: quantity })
      setConfirmation(data.data.booking)
      await loadEvent()
    } catch (reason) {
      const message = apiErrorMessage(reason, 'We couldn’t complete your booking.')
      await loadEvent()
      setError(message)
    } finally {
      setBooking(false)
    }
  }

  if (loading || loadedId !== id) return <main className="page-container"><div className="event-skeleton detail-skeleton" /></main>
  if (!event) return <main className="page-container"><div className="empty-state"><h1>Event unavailable</h1><p>{error || 'This event could not be found.'}</p><Link className="text-link" to="/events">Back to events <ArrowLeft size={16} /></Link></div></main>

  const started = new Date(event.dateTime) <= new Date()
  const soldOut = event.availableSeats < 1

  return (
    <main className="page-container event-detail-page">
      <Link className="back-link" to="/events"><ArrowLeft size={16} /> All events</Link>
      <div className="detail-hero" style={{ backgroundImage: `linear-gradient(90deg,rgba(15,15,15,.78),rgba(15,15,15,.08)),url(${event.image})` }}>
        <span className="image-category">{event.category}</span>
        <h1>{event.name}</h1>
        <p><CalendarDays size={16} /> {formatEventDate(event.dateTime, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })}</p>
        <p><MapPin size={16} /> {event.venue}</p>
      </div>
      <div className="detail-content">
        <section className="detail-description"><div className="eyebrow section-eyebrow">ABOUT THIS EVENT</div><h2>Make a memory.</h2><p>{event.description}</p><div className="availability-note"><Ticket size={17} /> {event.availableSeats} {event.availableSeats === 1 ? 'seat' : 'seats'} available</div></section>
        <aside className="booking-card">
          <div className="eyebrow section-eyebrow">YOUR NIGHT OUT</div><div className="booking-price">{formatMoney(event.ticketPrice)} <span>/ ticket</span></div>
          <div className="quantity-row"><div><strong>Tickets</strong><small>{soldOut ? 'Sold out' : `${event.availableSeats} available`}</small></div><div className="quantity-control"><button aria-label="Remove one ticket" disabled={quantity <= 1 || soldOut} onClick={() => setQuantity((value) => value - 1)}><Minus size={14} /></button><span>{quantity}</span><button aria-label="Add one ticket" disabled={quantity >= event.availableSeats || soldOut} onClick={() => setQuantity((value) => value + 1)}><Plus size={14} /></button></div></div>
          <div className="booking-total"><span>Total</span><strong>{formatMoney(event.ticketPrice * quantity)}</strong></div>
          {error && <p className="form-error" role="alert">{error}</p>}
          {confirmation ? <div className="booking-confirmation"><CheckCircle2 size={19} /><div><strong>Booking confirmed</strong><span>Reference {confirmation.bookingRef}</span></div><Link to="/my-bookings">View booking</Link></div> : soldOut || started ? <button className="button button-dark full-button" disabled>{started ? 'Event has started' : 'Sold out'}</button> : user?.role === 'ADMIN' ? <p className="admin-booking-note" role="status">Admin accounts manage events. Sign in with a customer account to book tickets.</p> : user ? <button className="button button-dark full-button" disabled={booking} onClick={bookTickets}>{booking ? 'Confirming…' : 'Book tickets'} <ArrowRight size={16} /></button> : <Link className="button button-dark full-button" to={`/login?returnTo=${encodeURIComponent(`/events/${id}`)}`}>Log in to book <ArrowRight size={16} /></Link>}
        </aside>
      </div>
    </main>
  )
}

export default EventDetailsPage
