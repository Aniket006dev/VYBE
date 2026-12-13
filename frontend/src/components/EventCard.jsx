import { ArrowRight, CalendarDays, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatEventDate, formatMoney } from '../utils/format.js'

function EventCard({ event }) {
  return (
    <article className="event-card">
      <Link className="event-image" to={`/events/${event._id}`} style={{ backgroundImage: `url(${event.image})` }} aria-label={`View ${event.name}`}>
        <span className="image-category">{event.category}</span>
        <span className="save-event">{event.availableSeats > 0 ? `${event.availableSeats} left` : 'Sold out'}</span>
      </Link>
      <div className="event-meta">
        <span><CalendarDays size={14} />{formatEventDate(event.dateTime)}</span>
        <span><MapPin size={14} />{event.venue}</span>
      </div>
      <div className="event-title-row"><h3>{event.name}</h3><span className="event-price">from {formatMoney(event.ticketPrice)}</span></div>
      <Link className="event-details" to={`/events/${event._id}`}>See the details <ArrowRight size={15} /></Link>
    </article>
  )
}

export default EventCard
