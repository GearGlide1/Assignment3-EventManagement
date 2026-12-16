import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Ellipsis, Plus, Pencil, Ban, Users } from 'lucide-react'
import * as Menu from '@radix-ui/react-dropdown-menu'
import { toast } from 'sonner'
import { Button } from '../components/ui/button'
import { Confirm, Results } from '../components/Common'
import EventForm from '../components/EventForm'
import { Status } from '../components/EventCard'
import { api, useAction, useData } from '../services/api'
import { formatDate } from '../services/events'
import { useAuth } from '../context/Auth'

export default function Manage() {
  const { user } = useAuth()
  const [editing, setEditing] = useState(null)
  const [cancelling, setCancelling] = useState(null)
  const { busy, run } = useAction()
  const state = useData('/events?manage=1')
  const events = state.data?.events

  function cancel() {
    run(async () => {
      await api.put('/events/' + cancelling._id, { status: 'cancelled' })
      toast.success('Event cancelled')
      setCancelling(null)
      state.refresh()
    })
  }

  return (
    <section className="page">
      <div className="list-heading">
        <div>
          <h1>Manage Events</h1>
          <p className="mt-2 text-secondary">
            {user.role === 'admin' ? 'All campus events' : 'Events you organize'} · Times in IST
          </p>
        </div>
        <Button onClick={() => setEditing({})}>
          <Plus />
          Create event
        </Button>
      </div>
      <Results
        state={state}
        empty={events?.length === 0 && 'Create your first event to open registration.'}
      >
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Event</th>
                <th>Registration</th>
                <th className="num">Registered</th>
                <th className="num">Capacity</th>
                <th className="num">Available</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {events?.map((event) => (
                <tr key={event._id}>
                  <td>
                    <Link
                      className="font-semibold hover:underline"
                      to={'/events/' + event._id}
                      state={{ back: '/manage' }}
                    >
                      {event.title}
                    </Link>
                    <span className="mt-1 block text-secondary">{formatDate(event.date, true)}</span>
                  </td>
                  <td>
                    <Status event={event} />
                  </td>
                  <td className="num">{event.registered}</td>
                  <td className="num">{event.capacity}</td>
                  <td className="num">{event.available}</td>
                  <td>
                    <div className="flex items-center justify-end gap-1">
                      <Button asChild variant="ghost" size="sm">
                        <Link to={'/manage/' + event._id}>
                          <Users />
                          Students
                        </Link>
                      </Button>
                      {['Cancelled', 'Past'].includes(event.registrationStatus) ? (
                        <span className="size-10" />
                      ) : (
                        <Menu.Root>
                          <Menu.Trigger asChild>
                            <Button
                              variant="outline"
                              size="icon"
                              aria-label={'Actions for ' + event.title}
                            >
                              <Ellipsis />
                            </Button>
                          </Menu.Trigger>
                          <Menu.Portal>
                            <Menu.Content
                              align="end"
                              sideOffset={5}
                              className="rounded-xl border bg-white p-1 shadow-lg"
                            >
                              <Menu.Item className="menu-item" onSelect={() => setEditing(event)}>
                                <Pencil />
                                Edit event
                              </Menu.Item>
                              <Menu.Item
                                className="menu-item text-red-800"
                                onSelect={() => setCancelling(event)}
                              >
                                <Ban />
                                Cancel event
                              </Menu.Item>
                            </Menu.Content>
                          </Menu.Portal>
                        </Menu.Root>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Results>
      {editing && <EventForm event={editing} close={() => setEditing(null)} refresh={state.refresh} />}
      {cancelling && (
        <Confirm
          title="Cancel this event?"
          description={
            cancelling.title + ' will be marked as cancelled for all students. This cannot be undone.'
          }
          label="Cancel event"
          busy={busy}
          close={() => setCancelling(null)}
          confirm={cancel}
        />
      )}
    </section>
  )
}
