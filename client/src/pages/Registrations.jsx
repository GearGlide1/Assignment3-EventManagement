import { Link } from 'react-router-dom'
import { useData } from '../services/api'
import { Button } from '../components/ui/button'
import { Results } from '../components/Common'
import EventCard from '../components/EventCard'

export default function Registrations() {
  const state = useData('/registrations/my')
  const events = state.data?.events
  return (
    <section className="page">
      <h1>My Registrations</h1>
      <p className="mt-2 mb-7 text-secondary">You can cancel a seat before the registration deadline.</p>
      <Results
        state={state}
        empty={events?.length === 0 && 'You haven’t registered for any events yet.'}
        action={
          <Button asChild>
            <Link to="/">Browse events</Link>
          </Button>
        }
      >
        <div className="event-grid">
          {events?.map((event) => (
            <EventCard key={event._id} event={event} refresh={state.refresh} mine />
          ))}
        </div>
      </Results>
    </section>
  )
}
