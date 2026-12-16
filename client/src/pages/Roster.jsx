import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Search } from 'lucide-react'
import { useData } from '../services/api'
import { formatDate } from '../services/events'
import { Status } from '../components/EventCard'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Results } from '../components/Common'

export default function Roster() {
  const { id } = useParams()
  const [params, setParams] = useSearchParams()
  const search = params.get('search') || ''
  const state = useData('/events/' + id + '/registrations?search=' + encodeURIComponent(search))
  const { event, registrations } = state.data || {}

  return (
    <section className="page">
      <Link className="back" to="/manage">
        <ArrowLeft />
        Manage Events
      </Link>
      {event && (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <h1>{event.title}</h1>
            <Status event={event} />
          </div>
          <p className="mt-2 text-secondary">
            {formatDate(event.date, true)} IST · {event.registered} of {event.capacity} registered ·{' '}
            {event.available} seats available
          </p>
        </>
      )}
      <div className="list-heading mt-8">
        <h2>Registered students</h2>
        <form
          key={search}
          className="flex w-full max-w-md items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            setParams({ search: new FormData(e.currentTarget).get('search').trim() })
          }}
        >
          <Input
            name="search"
            type="search"
            defaultValue={search}
            aria-label="Search by name or email"
            placeholder="Search by name or email"
            maxLength={150}
          />
          <Button size="icon" className="shrink-0" aria-label="Search">
            <Search />
          </Button>
          {search && (
            <Button variant="ghost" className="px-2" type="button" onClick={() => setParams({})}>
              Clear
            </Button>
          )}
        </form>
      </div>
      <Results
        state={state}
        empty={
          registrations?.length === 0 &&
          (search ? 'No students match your search.' : 'No students have registered yet.')
        }
      >
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Registered (IST)</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {registrations?.map((entry) => (
                <tr key={entry._id}>
                  <td className="font-medium">{entry.student.name}</td>
                  <td>{entry.student.email}</td>
                  <td>{formatDate(entry.registeredAt, true)}</td>
                  <td>
                    <span className="status capitalize" data-status="Open">
                      {entry.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Results>
    </section>
  )
}
