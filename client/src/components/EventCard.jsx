import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { CalendarDays, MapPin, Users, Check } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '../context/Auth'
import { api, useAction } from '../services/api'
import { categories, formatDate } from '../services/events'
import { Button } from './ui/button'
import { Confirm } from './Common'

export function Photo({ category }) {
  const { tile } = categories.find((c) => c.name === category)
  return (
    <div className="photo" aria-hidden="true">
      <img
        alt=""
        src="/categories.jpg"
        style={{ left: -(tile % 2) * 100 + '%', top: -Math.floor(tile / 2) * 100 + '%' }}
      />
    </div>
  )
}

export function CategoryBadge({ category }) {
  return (
    <span
      className="category-badge"
      style={{ background: categories.find((c) => c.name === category).color }}
    >
      {category}
    </span>
  )
}

export function Status({ event }) {
  const status = event.registrationStatus
  return (
    <span className="status" data-status={status}>
      {status}
    </span>
  )
}

export function EventAction({ event, refresh, allowCancel = false }) {
  const { user, manager } = useAuth()
  const { busy, run } = useAction()
  const [confirm, setConfirm] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const status = event.registrationStatus

  function enroll() {
    if (!user) {
      navigate('/login', {
        state: {
          from: '/events/' + event._id,
          eventTitle: event.title,
          back: location.state?.back || location.pathname + location.search,
        },
      })
      return
    }
    run(
      async () => {
        await api.post('/events/' + event._id + '/register')
        toast.success('Registered for ' + event.title)
        refresh()
      },
      (error) => {
        toast.error(error)
        refresh()
      },
    )
  }

  function cancel() {
    run(
      async () => {
        await api.delete('/registrations/' + event.registrationId)
        toast.success('Registration cancelled')
        setConfirm(false)
        refresh()
      },
      (error) => {
        toast.error(error)
        refresh()
      },
    )
  }

  if (manager || status === 'Cancelled') return <Status event={event} />
  if (event.registrationId) {
    if (allowCancel && ['Open', 'Full'].includes(status)) {
      return (
        <>
          <Button size="sm" variant="outline" className="text-red-800" onClick={() => setConfirm(true)}>
            Cancel
          </Button>
          {confirm && (
            <Confirm
              title="Cancel registration?"
              description={'Your seat at ' + event.title + ' will be released.'}
              label="Cancel registration"
              close={() => setConfirm(false)}
              confirm={cancel}
              busy={busy}
            />
          )}
        </>
      )
    }
    return (
      <span className="status" data-status="Open">
        <Check className="size-4" />
        Registered
      </span>
    )
  }
  if (status !== 'Open') return <Status event={event} />
  return (
    <Button size="sm" disabled={busy} onClick={enroll}>
      {busy ? 'Saving…' : 'Register'}
    </Button>
  )
}

export default function EventCard({ event, refresh, mine }) {
  const location = useLocation()
  return (
    <article className="event-card">
      <Photo category={event.category} />
      <div className="card-body">
        <CategoryBadge category={event.category} />
        <h3>
          <Link to={'/events/' + event._id} state={{ back: location.pathname + location.search }}>
            {event.title}
          </Link>
        </h3>
        <p>
          <CalendarDays />
          <time dateTime={event.date}>
            {formatDate(event.date, new Date(event.date).getFullYear() !== new Date().getFullYear())}
          </time>
        </p>
        <p>
          <MapPin />
          <span className="truncate" title={event.venue}>
            {event.venue}
          </span>
        </p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
          <p title={event.registered + ' registered out of ' + event.capacity}>
            <Users />
            {event.registrationStatus === 'Past' || event.status === 'cancelled'
              ? event.registered + ' registered'
              : event.available + ' of ' + event.capacity + ' left'}
          </p>
          <div className="relative z-10">
            <EventAction event={event} refresh={refresh} allowCancel={mine} />
          </div>
        </div>
      </div>
    </article>
  )
}
