import { Link, useLocation, useParams } from 'react-router-dom'
import { ArrowLeft, CalendarDays, MapPin, Clock, Users } from 'lucide-react'
import { useData } from '../services/api'

import { formatDate } from '../services/events'
import { Results } from '../components/Common'
import { CategoryBadge, Photo, EventAction, Status } from '../components/EventCard'

export default function Details() {
  const { id } = useParams()

  const back = useLocation().state?.back || '/'
  const state = useData('/events/' + id)
  const event = state.data?.event
  return (
    <div className="page max-w-5xl mx-auto">
      <Link className="back" to={back}>
        <ArrowLeft />
        Back to{' '}
        {back === '/registrations' ? 'my registrations' : back === '/manage' ? 'management' : 'events'}
      </Link>
      <Results state={state}>
        {event && (
          <article className="grid items-start gap-7 rounded-2xl border bg-white p-5 md:grid-cols-[2fr_3fr] md:p-8">
            <div className="overflow-hidden rounded-xl">
              <Photo category={event.category} />
            </div>
            <div className="min-w-0">
              <div className="mb-3 flex flex-wrap items-center gap-3">
                <CategoryBadge category={event.category} />
                {event.registrationId && ['Past', 'Closed'].includes(event.registrationStatus) && (
                  <Status event={event} />
                )}
              </div>
              <h1>{event.title}</h1>
              <p className="my-5 whitespace-pre-wrap text-secondary">{event.description}</p>
              <div className="grid gap-3 text-sm">
                <p className="line">
                  <CalendarDays />
                  {formatDate(event.date, true)} IST
                </p>
                <p className="line">
                  <MapPin />
                  {event.venue}
                </p>
                <p className="line">
                  <Clock />
                  Register by {formatDate(event.registrationDeadline, true)} IST
                </p>
                <p className="line">
                  <Users />
                  {event.registrationStatus === 'Past' || event.status === 'cancelled'
                    ? event.registered + ' registered'
                    : event.available + ' of ' + event.capacity + ' seats available'}
                </p>
              </div>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-5">
                {event.registrationId && ['Full', 'Open'].includes(event.registrationStatus) && (
                  <span className="text-sm font-medium text-primary">You’re registered</span>
                )}
                <EventAction event={event} refresh={state.refresh} allowCancel />
              </div>
            </div>
          </article>
        )}
      </Results>
    </div>
  )
}
