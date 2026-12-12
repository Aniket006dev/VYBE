import { useState } from 'react'
import { ArrowDownRight, ArrowRight, CalendarDays, ChevronDown, Compass, MapPin, Menu, Search, Sparkles, Ticket, X } from 'lucide-react'
import { motion } from 'framer-motion'

const events = [
  { name: 'Afterglow Festival', category: 'Music', date: 'Sat, Jun 19 · 6:30 PM', venue: 'Pier 27, San Francisco', price: '$48', image: 'photo-1459749411175-04bf5292ceea', tone: 'violet' },
  { name: 'The Art of Slow Living', category: 'Culture', date: 'Sun, Jun 20 · 10:00 AM', venue: 'The Greenhouse, Oakland', price: '$24', image: 'photo-1531058020387-3be344556be6', tone: 'sand' },
  { name: 'City Lights: Open Air', category: 'Nightlife', date: 'Fri, Jun 25 · 8:00 PM', venue: 'Rooftop at Midway', price: '$35', image: 'photo-1470229722913-7c0e2dbbafd3', tone: 'blue' },
]

const categories = ['All events', 'Music', 'Food & drink', 'Arts & culture', 'Outdoors', 'Nightlife']

function App() {
  const [activeCategory, setActiveCategory] = useState('All events')
  const [menuOpen, setMenuOpen] = useState(false)
  const [query, setQuery] = useState('')
  const visibleEvents = events.filter((event) => (activeCategory === 'All events' || event.category.toLowerCase() === activeCategory.toLowerCase()) && `${event.name} ${event.venue} ${event.category}`.toLowerCase().includes(query.toLowerCase()))

  return (
    <div className="site-shell">
      <header className="topbar">
        <a className="wordmark" href="#home" aria-label="VYBE home"><span className="brand-mark">v</span>vybe<span className="brand-period">.</span></a>
        <nav className={menuOpen ? 'nav-links nav-open' : 'nav-links'} aria-label="Main navigation">
          <a className="nav-active" href="#discover" onClick={() => setMenuOpen(false)}>Discover</a>
          <a href="#categories" onClick={() => setMenuOpen(false)}>Categories</a>
          <a href="#how-it-works" onClick={() => setMenuOpen(false)}>How it works</a>
        </nav>
        <div className="nav-actions">
          <a className="login-link" href="/login">Log in</a>
          <a className="button button-dark nav-cta" href="/register">Get started <ArrowRight size={15} /></a>
        </div>
        <button className="menu-toggle" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
      </header>

      <main id="home">
        <section className="hero" id="discover">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> GOOD THINGS ARE HAPPENING</div>
            <h1>Find your next<br /><span>unforgettable</span><br />experience.</h1>
            <p className="hero-subtitle">The people, places and moments that make a city feel alive. Find your kind of wonderful.</p>
            <form className="search-bar" onSubmit={(event) => { event.preventDefault(); document.getElementById('upcoming')?.scrollIntoView({ behavior: 'smooth' }) }}>
              <Search size={19} />
              <input aria-label="Search events" placeholder="Artists, events, or places" value={query} onChange={(event) => setQuery(event.target.value)} />
              <span className="search-divider" />
              <button type="button" className="location-select"><MapPin size={16} /><span>San Francisco</span><ChevronDown size={14} /></button>
              <button className="search-submit" aria-label="Search"><ArrowRight size={19} /></button>
            </form>
            <div className="hero-footnote"><Sparkles size={14} /> A little more living, a little less scrolling.</div>
          </div>
          <div className="hero-art" aria-label="Live music crowd at a concert">
            <div className="hero-image" />
            <div className="image-shade" />
            <div className="hero-stamp"><span>THE CITY<br />IS YOURS</span><ArrowDownRight size={25} /></div>
            <div className="hero-event-card">
              <div className="tiny-label"><span className="live-dot" /> THIS SATURDAY</div>
              <div className="event-card-title">The nights<br />we remember.</div>
              <div className="hero-card-bottom"><span>Live at Pier 27</span><span className="circle-arrow"><ArrowRight size={15} /></span></div>
            </div>
            <div className="image-credit">PHOTO BY ALEX RIVERA</div>
          </div>
          <div className="hero-index"><span>01</span><i /><span>03</span></div>
        </section>

        <section className="ticker" aria-label="Popular event categories"><div className="ticker-track"><span>MAKE A NIGHT OF IT</span><b>✳</b><span>FIND YOUR PEOPLE</span><b>✳</b><span>GO SOMEWHERE NEW</span><b>✳</b><span>MAKE A NIGHT OF IT</span><b>✳</b><span>FIND YOUR PEOPLE</span><b>✳</b><span>GO SOMEWHERE NEW</span></div></section>

        <section className="events-section section-wrap" id="upcoming">
          <div className="section-heading">
            <div><div className="eyebrow section-eyebrow">YOUR CITY, IN FULL COLOR</div><h2>Plans worth <em>making.</em></h2></div>
            <a className="text-link" href="/events">Explore all events <ArrowRight size={17} /></a>
          </div>
          <div className="category-row" id="categories" role="group" aria-label="Filter events by category">
            {categories.map((category) => <button key={category} className={activeCategory === category ? 'category-chip selected' : 'category-chip'} onClick={() => setActiveCategory(category)}>{category}</button>)}
          </div>
          {visibleEvents.length ? <div className="event-grid">{visibleEvents.map((event, index) => <motion.article className="event-card" key={event.name} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .2 }} transition={{ duration: .45, delay: index * .08 }}>
            <a className={`event-image ${event.tone}`} href="/events" style={{ backgroundImage: `url(https://images.unsplash.com/${event.image}?auto=format&fit=crop&w=900&q=85)` }} aria-label={`View ${event.name}`}><span className="image-category">{event.category}</span><span className="save-event" aria-hidden="true"><Sparkles size={15} /></span></a>
            <div className="event-meta"><span><CalendarDays size={14} />{event.date}</span><span><MapPin size={14} />{event.venue}</span></div>
            <div className="event-title-row"><h3>{event.name}</h3><span className="event-price">from {event.price}</span></div>
            <a className="event-details" href="/events">See the details <ArrowRight size={15} /></a>
          </motion.article>)}</div> : <div className="empty-state"><Compass size={24} /><h3>Nothing on this list just yet.</h3><p>Try another category or search for something nearby.</p><button className="text-link" onClick={() => { setActiveCategory('All events'); setQuery('') }}>Clear filters <ArrowRight size={16} /></button></div>}
          <div className="section-bottom"><span>GOOD PLANS, CLOSE BY <span className="tiny-star">✳</span></span><a href="/events">See what’s happening <ArrowRight size={15} /></a></div>
        </section>

        <section className="manifesto" id="how-it-works"><div className="manifesto-inner"><div className="manifesto-art"><div className="manifesto-photo" /><div className="manifesto-note">TAKE THE<br />LONG WAY<br />HOME <ArrowDownRight size={24} /></div><div className="manifesto-number">GOOD<br />TIMES<br /><span>№ 001</span></div></div><div className="manifesto-copy"><div className="eyebrow"><span className="eyebrow-dot" /> THIS IS YOUR SIGN</div><h2>Life’s better<br />when you’re<br /><em>out there.</em></h2><p>Not just another thing to scroll past. A show that gives you goosebumps. A table full of new friends. Your new favorite place, found by accident.</p><a href="/events" className="button button-light">See what’s out there <ArrowRight size={16} /></a></div></div></section>

        <section className="final-cta section-wrap"><div><div className="eyebrow section-eyebrow">THE GOOD STUFF IS OUT THERE</div><h2>Make room for<br /><em>something real.</em></h2></div><a className="button button-dark" href="/register">Find your next thing <ArrowRight size={17} /></a><span className="cta-scribble">✳</span></section>
      </main>

      <footer className="footer"><a className="wordmark" href="#home"><span className="brand-mark">v</span>vybe<span className="brand-period">.</span></a><span>More life, less maybe.</span><div className="footer-links"><a href="/events">Discover</a><a href="/login">Log in</a><a href="/register">Join VYBE</a></div><span className="copyright">© 2026 VYBE</span></footer>
    </div>
  )
}

export default App
