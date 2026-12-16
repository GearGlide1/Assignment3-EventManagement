import Event from '../models/Event.js'
import { check } from '../middleware/errors.js'
import { activeCount, findEvent, present, searchTerm } from './events.js'

function openRegistration() {
  const now = new Date()
  return { status: 'active', date: { $gt: now }, registrationDeadline: { $gt: now } }
}

export async function enroll(req, res) {
  const student = req.user._id
  // The same database write checks duplicate seats and capacity even under contention.
  const event = await Event.findOneAndUpdate(
    {
      _id: req.params.id,
      ...openRegistration(),
      registrations: { $not: { $elemMatch: { student, status: 'active' } } },
      $expr: { $lt: [activeCount, '$capacity'] },
    },
    { $push: { registrations: { student } } },
    { returnDocument: 'after' },
  )

  if (!event) {
    const current = present(await findEvent(req.params.id), req.user)
    check(!current.registrationId, 409, 'You are already registered.')
    check(current.registrationStatus !== 'Full', 409, 'All seats are taken.')
    check(false, 400, 'Registration is unavailable. Check the event status and deadline.')
  }
  res.status(201).json({ event: present(event, req.user) })
}

export async function mine(req, res) {
  const events = await Event.find({
    registrations: { $elemMatch: { student: req.user._id, status: 'active' } },
  }).sort({ date: 1 })
  res.json({ events: events.map((event) => present(event, req.user)) })
}

export async function cancel(req, res) {
  const entry = { _id: req.params.id, student: req.user._id, status: 'active' }
  const event = await Event.findOneAndUpdate(
    {
      ...openRegistration(),
      registrations: { $elemMatch: entry },
    },
    { $set: { 'registrations.$.status': 'cancelled' } },
    { returnDocument: 'after' },
  )
  if (!event) {
    const owned = await Event.exists({ registrations: { $elemMatch: entry } })
    check(owned, 404, 'Registration not found.')
    check(false, 400, 'Cancellation is closed for this event.')
  }
  res.json({ event: present(event, req.user) })
}

export async function roster(req, res) {
  const event = await findEvent(req.params.id, req.user)
  const info = present(event, req.user)
  const term = searchTerm(req.query.search)
  await event.populate('registrations.student', 'name email')
  const registrations = event.registrations.filter(
    ({ status, student }) =>
      status === 'active' &&
      student &&
      [student.name, student.email].some((value) => value.toLowerCase().includes(term)),
  )
  res.json({ event: info, registrations })
}
