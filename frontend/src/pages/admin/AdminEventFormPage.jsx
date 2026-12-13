import { useEffect, useMemo, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, ArrowRight, ImagePlus } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { z } from 'zod'
import api, { apiErrorMessage } from '../../services/api.js'

const futureDate = z.string().min(1, 'Choose a date and time').refine((value) => new Date(value) > new Date(), 'Choose a future date and time')
const commonFields = {
  name: z.string().trim().min(3, 'Use at least 3 characters').max(160),
  description: z.string().trim().min(10, 'Add a little more detail').max(10000),
  venue: z.string().trim().min(2, 'Enter a venue').max(200),
  category: z.string().trim().min(2, 'Choose a category').max(80),
  dateTime: futureDate,
  ticketPrice: z.coerce.number().finite().min(0, 'Price cannot be negative').max(1000000),
  image: z.string().trim().url('Enter a valid image URL').refine((value) => /^https?:\/\//i.test(value), 'Image must use HTTP or HTTPS'),
}
const createSchema = z.object({ ...commonFields, eventCode: z.string().trim().min(3).max(32).regex(/^[a-zA-Z0-9_-]+$/, 'Use letters, numbers, dashes, or underscores'), totalSeats: z.coerce.number().int().min(1, 'Add at least one seat').max(1000000) })
const updateSchema = z.object(commonFields)

function AdminEventFormPage() {
  const { id } = useParams()
  const editing = Boolean(id)
  const navigate = useNavigate()
  const [loading, setLoading] = useState(editing)
  const [loadError, setLoadError] = useState('')
  const schema = useMemo(() => editing ? updateSchema : createSchema, [editing])
  const { control, register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema), defaultValues: { eventCode: '', name: '', description: '', venue: '', category: '', dateTime: '', ticketPrice: 0, totalSeats: 100, image: '' } })
  const image = useWatch({ control, name: 'image' })

  useEffect(() => {
    if (!editing) return
    let active = true
    api.get(`/events/${id}`)
      .then(({ data }) => {
        if (!active) return
        const event = data.data.event
        reset({ name: event.name, description: event.description, venue: event.venue, category: event.category, dateTime: new Date(new Date(event.dateTime).getTime() - new Date(event.dateTime).getTimezoneOffset() * 60000).toISOString().slice(0, 16), ticketPrice: event.ticketPrice, image: event.image })
      })
      .catch((reason) => { if (active) setLoadError(apiErrorMessage(reason, 'This event could not be loaded.')) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [editing, id, reset])

  async function submit(values) {
    const payload = { ...values, dateTime: new Date(values.dateTime).toISOString() }
    try {
      if (editing) await api.put(`/events/${id}`, payload)
      else await api.post('/events', payload)
      navigate('/admin/events', { replace: true })
    } catch (reason) {
      setError('root', { message: apiErrorMessage(reason, 'The event could not be saved.') })
    }
  }

  if (loading) return <main className="admin-content"><div className="event-skeleton admin-form-skeleton" /></main>
  if (loadError) return <main className="admin-content"><div className="admin-error" role="alert">{loadError} <Link to="/admin/events">Back to events</Link></div></main>

  return (
    <main className="admin-content">
      <Link className="admin-back-link" to="/admin/events"><ArrowLeft size={15} /> Back to events</Link>
      <div className="admin-page-heading"><div><div className="eyebrow section-eyebrow">{editing ? 'REFINE THE DETAILS' : 'MAKE SOMETHING HAPPEN'}</div><h1>{editing ? <>Edit <em>event.</em></> : <>Create an <em>event.</em></>}</h1><p>{editing ? 'Update the information guests see.' : 'Give your next gathering a place to begin.'}</p></div></div>
      <form className="admin-event-form" onSubmit={handleSubmit(submit)} noValidate>
        <section className="admin-form-section"><div className="admin-form-section-heading"><span>01</span><div><h2>The basics</h2><p>Name, category and a memorable image.</p></div></div>
          <div className="admin-form-grid">
            {!editing && <label>Event code<input placeholder="VYBE-SUMMER-01" {...register('eventCode')} aria-invalid={Boolean(errors.eventCode)} />{errors.eventCode && <small className="field-error">{errors.eventCode.message}</small>}</label>}
            <label className="form-wide">Event name<input placeholder="An evening worth remembering" {...register('name')} aria-invalid={Boolean(errors.name)} />{errors.name && <small className="field-error">{errors.name.message}</small>}</label>
            <label>Category<select {...register('category')} aria-invalid={Boolean(errors.category)}><option value="">Choose a category</option>{['Music', 'Food & drink', 'Arts & culture', 'Outdoors', 'Nightlife', 'Sports', 'Community', 'Other'].map((category) => <option key={category}>{category}</option>)}</select>{errors.category && <small className="field-error">{errors.category.message}</small>}</label>
            <label className="form-wide">Description<textarea rows="5" placeholder="Tell people what makes this event worth showing up for..." {...register('description')} aria-invalid={Boolean(errors.description)} />{errors.description && <small className="field-error">{errors.description.message}</small>}</label>
            <label className="form-wide">Event image URL<input type="url" placeholder="https://..." {...register('image')} aria-invalid={Boolean(errors.image)} />{errors.image && <small className="field-error">{errors.image.message}</small>}</label>
            {image && /^https?:\/\//i.test(image) && <div className="admin-image-preview"><img src={image} alt="Event cover preview" onError={(event) => { event.currentTarget.hidden = true }} /><span><ImagePlus size={15} /> Cover preview</span></div>}
          </div>
        </section>
        <section className="admin-form-section"><div className="admin-form-section-heading"><span>02</span><div><h2>Time & place</h2><p>Help guests know when and where to be.</p></div></div>
          <div className="admin-form-grid"><label>Venue<input placeholder="Venue name and city" {...register('venue')} aria-invalid={Boolean(errors.venue)} />{errors.venue && <small className="field-error">{errors.venue.message}</small>}</label><label>Date and time<input type="datetime-local" {...register('dateTime')} aria-invalid={Boolean(errors.dateTime)} />{errors.dateTime && <small className="field-error">{errors.dateTime.message}</small>}</label></div>
        </section>
        <section className="admin-form-section"><div className="admin-form-section-heading"><span>03</span><div><h2>Tickets</h2><p>Set the price and the room capacity.</p></div></div>
          <div className="admin-form-grid"><label>Ticket price<input type="number" min="0" step="0.01" {...register('ticketPrice', { valueAsNumber: true })} aria-invalid={Boolean(errors.ticketPrice)} />{errors.ticketPrice && <small className="field-error">{errors.ticketPrice.message}</small>}</label>{!editing && <label>Total seats<input type="number" min="1" max="1000000" {...register('totalSeats', { valueAsNumber: true })} aria-invalid={Boolean(errors.totalSeats)} />{errors.totalSeats && <small className="field-error">{errors.totalSeats.message}</small>}</label>}{editing && <div className="seat-edit-note">Seat capacity changes are managed with Add seats after saving.</div>}</div>
        </section>
        {errors.root && <p className="form-error" role="alert">{errors.root.message}</p>}
        <div className="admin-form-actions"><Link to="/admin/events" className="button button-quiet">Cancel</Link><button className="button button-dark" disabled={isSubmitting}>{isSubmitting ? 'Saving...' : editing ? 'Save changes' : 'Create event'} <ArrowRight size={15} /></button></div>
      </form>
    </main>
  )
}

export default AdminEventFormPage
