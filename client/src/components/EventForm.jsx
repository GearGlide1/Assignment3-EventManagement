import { useState } from 'react'
import { toast } from 'sonner'
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogDescription } from './ui/dialog'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { categories, campusTime } from '../services/events'
import { api, useAction } from '../services/api'

export default function EventForm({ event, close, refresh }) {
  const editing = Boolean(event._id)
  const { busy, run } = useAction()
  const [error, setError] = useState('')

  function submit(e) {
    e.preventDefault()
    const values = Object.fromEntries(new FormData(e.currentTarget))
    values.capacity = Number(values.capacity)
    for (const name of ['date', 'registrationDeadline']) values[name] += ':00+05:30'
    setError('')
    run(async () => {
      if (editing) await api.put('/events/' + event._id, values)
      else await api.post('/events', values)
      toast.success(editing ? 'Event updated' : 'Event published')
      close()
      refresh()
    }, setError)
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !busy) close()
      }}
    >
      <DialogContent className="max-w-xl">
        <DialogTitle className="text-2xl font-bold">
          {editing ? 'Edit event' : 'Create event'}
        </DialogTitle>
        <DialogDescription className="mt-1 text-sm text-secondary">
          All dates and times use India Standard Time (IST).
        </DialogDescription>
        <form onSubmit={submit} className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="sm:col-span-2">
            Event title
            <Input name="title" defaultValue={event.title} required maxLength={110} />
          </label>
          <label className="sm:col-span-2">
            Description
            <textarea
              className="field min-h-24 resize-y"
              name="description"
              defaultValue={event.description}
              maxLength={4000}
              required
            />
          </label>
          <label>
            Category
            <select className="field" name="category" defaultValue={event.category || ''} required>
              <option disabled value="">
                Select category
              </option>
              {categories.map((c) => (
                <option key={c.name}>{c.name}</option>
              ))}
            </select>
          </label>
          <label>
            Capacity
            <Input
              type="number"
              name="capacity"
              defaultValue={event.capacity}
              step={1}
              min={event.registered || 1}
              required
            />
          </label>
          <label className="sm:col-span-2">
            Venue
            <Input name="venue" defaultValue={event.venue} maxLength={140} required />
          </label>
          <label>
            Event date and time
            <Input
              type="datetime-local"
              name="date"
              defaultValue={editing ? campusTime(event.date) : ''}
              min={campusTime(Date.now())}
              required
            />
          </label>
          <label>
            Registration deadline
            <Input
              type="datetime-local"
              name="registrationDeadline"
              defaultValue={editing ? campusTime(event.registrationDeadline) : ''}
              required
            />
          </label>
          {error && (
            <p className="sm:col-span-2" role="alert">
              {error}
            </p>
          )}
          <div className="mt-2 flex flex-wrap justify-end gap-2 sm:col-span-2">
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={busy}>
                Discard
              </Button>
            </DialogClose>
            <Button disabled={busy}>
              {busy ? 'Saving…' : editing ? 'Save changes' : 'Publish event'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
