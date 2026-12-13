import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Search, SlidersHorizontal, X } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import EventCard from '../components/EventCard.jsx'
import api, { apiErrorMessage } from '../services/api.js'

const categories = ['Music', 'Food & drink', 'Arts & culture', 'Outdoors', 'Nightlife']

function EventsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [debouncedQuery, setDebouncedQuery] = useState(query)
  const [category, setCategory] = useState(searchParams.get('category') || '')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [sort, setSort] = useState('date_asc')
  const [page, setPage] = useState(1)
  const [result, setResult] = useState({ events: [], pagination: { pages: 0, total: 0 } })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query.trim()), 300)
    return () => window.clearTimeout(timer)
  }, [query])

  useEffect(() => {
    const params = { page, limit: 9, sort }
    if (debouncedQuery) params.q = debouncedQuery
    if (category) params.category = category
    if (from) params.from = from
    if (to) params.to = to
    if (minPrice !== '') params.minPrice = minPrice
    if (maxPrice !== '') params.maxPrice = maxPrice

    let active = true
    api.get('/events/search', { params })
      .then(({ data }) => { if (active) setResult(data.data) })
      .catch((reason) => { if (active) setError(apiErrorMessage(reason, 'Events could not be loaded right now.')) })
      .finally(() => { if (active) setLoading(false) })
    const urlParams = new URLSearchParams()
    if (debouncedQuery) urlParams.set('q', debouncedQuery)
    if (category) urlParams.set('category', category)
    setSearchParams(urlParams, { replace: true })
    return () => { active = false }
  }, [debouncedQuery, category, from, to, minPrice, maxPrice, sort, page, retry, setSearchParams])

  function clearFilters() {
    setLoading(true)
    setError('')
    setQuery(''); setCategory(''); setFrom(''); setTo(''); setMinPrice(''); setMaxPrice(''); setSort('date_asc'); setPage(1)
  }

  function updateFilter(setter, value) {
    setLoading(true)
    setError('')
    setter(value)
    setPage(1)
  }

  function retrySearch() {
    setLoading(true)
    setError('')
    setRetry((value) => value + 1)
  }

  return (
    <main className="page-container">
      <div className="eyebrow section-eyebrow">GOOD THINGS ARE HAPPENING</div>
      <div className="page-title-row"><div><h1 className="page-title">Find your <em>people.</em></h1><p className="page-intro">A good plan is closer than you think.</p></div><span className="results-count">{loading ? 'Loading…' : `${result.pagination.total} ${result.pagination.total === 1 ? 'event' : 'events'}`}</span></div>
      <div className="filter-panel">
        <label className="filter-search"><Search size={17} /><input value={query} onChange={(event) => updateFilter(setQuery, event.target.value)} placeholder="Search events, venues, or categories" aria-label="Search events" /></label>
        <div className="filter-controls">
          <label>Category<select value={category} onChange={(event) => updateFilter(setCategory, event.target.value)}><option value="">All categories</option>{categories.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
          <label>From<input type="date" value={from} onChange={(event) => updateFilter(setFrom, event.target.value)} /></label>
          <label>To<input type="date" value={to} onChange={(event) => updateFilter(setTo, event.target.value)} /></label>
          <label>Min price<input type="number" min="0" step="0.01" value={minPrice} onChange={(event) => updateFilter(setMinPrice, event.target.value)} placeholder="$0" /></label>
          <label>Max price<input type="number" min="0" step="0.01" value={maxPrice} onChange={(event) => updateFilter(setMaxPrice, event.target.value)} placeholder="Any" /></label>
          <label>Sort<select value={sort} onChange={(event) => updateFilter(setSort, event.target.value)}><option value="date_asc">Soonest</option><option value="date_desc">Latest date</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option><option value="newest">Recently added</option></select></label>
        </div>
        <button className="clear-filters" onClick={clearFilters}><X size={14} /> Clear filters</button>
      </div>
      {error ? <div className="empty-state"><SlidersHorizontal size={24} /><h3>We couldn't load the events.</h3><p>{error}</p><button className="text-link" onClick={retrySearch}>Try again <ArrowRight size={16} /></button></div> : loading ? <div className="event-grid">{[0, 1, 2].map((item) => <div className="event-skeleton" key={item} />)}</div> : result.events.length ? <div className="event-grid">{result.events.map((event) => <EventCard key={event._id} event={event} />)}</div> : <div className="empty-state"><Search size={24} /><h3>No events match those filters.</h3><p>Clear a filter and see what else is happening.</p><button className="text-link" onClick={clearFilters}>Clear filters <ArrowRight size={16} /></button></div>}
      {result.pagination.pages > 1 && <nav className="pagination" aria-label="Event pages"><button disabled={page <= 1 || loading} onClick={() => updateFilter(setPage, page - 1)}><ArrowLeft size={15} /> Previous</button><span>Page {page} of {result.pagination.pages}</span><button disabled={page >= result.pagination.pages || loading} onClick={() => updateFilter(setPage, page + 1)}>Next <ArrowRight size={15} /></button></nav>}
    </main>
  )
}

export default EventsPage
