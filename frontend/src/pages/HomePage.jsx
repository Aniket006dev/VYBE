import { useEffect, useState } from 'react'
import { ArrowDownRight, ArrowRight, CalendarDays, Compass, MapPin, Search, Sparkles } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import api, { apiErrorMessage } from '../services/api.js'
import EventCard from '../components/EventCard.jsx'

const categories = ['Music', 'Food & drink', 'Arts & culture', 'Outdoors', 'Nightlife']
const tickerItems = ['MAKE A NIGHT OF IT', '✳', 'FIND YOUR PEOPLE', '✳', 'GO SOMEWHERE NEW', '✳']

function HomePage() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    let active = true
    api.get('/events', { params: { page: 1, limit: 6, sort: 'date_asc' } })
      .then(({ data }) => { if (active) setEvents(data.data.events) })
      .catch((reason) => { if (active) setError(apiErrorMessage(reason, 'Events could not be loaded right now.')) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [retry])

  function searchEvents(event) {
    event.preventDefault()
    const params = new URLSearchParams()
    if (query.trim()) params.set('q', query.trim())
    navigate(`/events${params.size ? `?${params}` : ''}`)
  }

  return (
    <main id="home">
      <section className="hero" id="discover">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> GOOD THINGS ARE HAPPENING</div>
          <h1>Find your next<br /><span>unforgettable</span><br />experience.</h1>
          <p className="hero-subtitle">Discover concerts, culture and experiences happening around you. Find your kind of wonderful.</p>
          <form className="search-bar" onSubmit={searchEvents}>
            <Search size={19} />
            <input aria-label="Search events" placeholder="Artists, events, or places" value={query} onChange={(event) => setQuery(event.target.value)} />
            <span className="search-divider" />
            <span className="location-select"><MapPin size={16} /><span>Find your city</span></span>
            <button className="search-submit" aria-label="Search events"><ArrowRight size={19} /></button>
          </form>
          <div className="hero-footnote"><Sparkles size={14} /> A little more living, a little less scrolling.</div>
        </div>
        <div className="hero-art" aria-label="Live music crowd at a concert">
          <div className="hero-image" /><div className="image-shade" />
          <div className="hero-stamp"><span>THE CITY<br />IS YOURS</span><ArrowDownRight size={25} /></div>
          <div className="hero-event-card"><div className="tiny-label"><span className="live-dot" /> FIND YOUR NEXT SHOW</div><div className="event-card-title">The nights<br />we remember.</div><div className="hero-card-bottom"><span>Make a night of it</span><span className="circle-arrow"><ArrowRight size={15} /></span></div></div>
          <div className="image-credit">LIVE MUSIC, LIVE A LITTLE</div>
        </div>
        <div className="hero-index"><span>01</span><i /><span>03</span></div>
      </section>

      <section className="ticker" aria-label="Popular event categories"><div className="ticker-track">{[0, 1].map((group) => <div className="ticker-group" aria-hidden={group === 1 ? 'true' : undefined} key={group}>{Array.from({ length: 4 }, (_, repeat) => tickerItems.map((item, index) => index % 2 === 0 ? <span key={`${repeat}-${index}`}>{item}</span> : <b key={`${repeat}-${index}`}>{item}</b>))}</div>)}</div></section>

      <section className="events-section section-wrap" id="upcoming">
        <div className="section-heading"><div><div className="eyebrow section-eyebrow">YOUR CITY, IN FULL COLOR</div><h2>Plans worth <em>making.</em></h2></div><Link className="text-link" to="/events">Explore all events <ArrowRight size={17} /></Link></div>
        <div className="category-row" id="categories" role="group" aria-label="Explore event categories">
          {categories.map((category) => <button key={category} className="category-chip" onClick={() => navigate(`/events?category=${encodeURIComponent(category)}`)}>{category}</button>)}
        </div>
          {loading ? <div className="event-grid">{[0, 1, 2].map((item) => <div className="event-skeleton" key={item} />)}</div> : error ? <div className="empty-state"><Compass size={24} /><h3>We couldn't load the events.</h3><p>{error}</p><button className="text-link" onClick={() => { setLoading(true); setError(''); setRetry((value) => value + 1) }}>Try again <ArrowRight size={16} /></button></div> : events.length ? <motion.div className="event-grid" initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: .07 } } }}>{events.map((event) => <motion.div key={event._id} variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}><EventCard event={event} /></motion.div>)}</motion.div> : <div className="empty-state"><CalendarDays size={24} /><h3>Nothing on the calendar yet.</h3><p>New events will show up here as they're announced.</p><Link className="text-link" to="/events">Explore all events <ArrowRight size={16} /></Link></div>}
        <div className="section-bottom"><span>GOOD PLANS, CLOSE BY <span className="tiny-star">✳</span></span><Link to="/events">See what’s happening <ArrowRight size={15} /></Link></div>
      </section>

      <section className="manifesto" id="how-it-works"><div className="manifesto-inner"><div className="manifesto-art"><div className="manifesto-photo" /><div className="manifesto-note">TAKE THE<br />LONG WAY<br />HOME <ArrowDownRight size={24} /></div><div className="manifesto-number">GOOD<br />TIMES<br /><span>№ 001</span></div></div><div className="manifesto-copy"><div className="eyebrow"><span className="eyebrow-dot" /> THIS IS YOUR SIGN</div><h2>Life’s better<br />when you’re<br /><em>out there.</em></h2><p>Not just another thing to scroll past. A show that gives you goosebumps. A table full of new friends. Your new favorite place, found by accident.</p><Link to="/events" className="button button-light">See what’s out there <ArrowRight size={16} /></Link></div></div></section>

      <section className="final-cta section-wrap"><div><div className="eyebrow section-eyebrow">THE GOOD STUFF IS OUT THERE</div><h2>Make room for<br /><em>something real.</em></h2></div><Link className="button button-dark" to="/events">Find your next thing <ArrowRight size={17} /></Link><span className="cta-scribble">✳</span></section>
    </main>
  )
}

export default HomePage
