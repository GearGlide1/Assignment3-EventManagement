import Event, { categories } from '../models/Event.js'
import { check } from '../middleware/errors.js'

export const activeCount = {
  $size: { $filter: { input: '$registrations', as: 'r', cond: { $eq: ['$$r.status', 'active'] } } },
}

export function present(event, user) {
  const { registrations, __v, ...info } = event.toObject()
  const active = registrations.filter((r) => r.status === 'active')
  const mine = active.find((r) => r.student.equals(user?._id))
  const available = info.capacity - active.length
  let registrationStatus = 'Open'
  if (info.status === 'cancelled') registrationStatus = 'Cancelled'
  else if (info.date <= new Date()) registrationStatus = 'Past'
  else if (info.registrationDeadline <= new Date()) registrationStatus = 'Closed'
  else if (!available) registrationStatus = 'Full'
  return {
    ...info,
    registered: active.length,
    available,
    registrationStatus,
    registrationId: mine?._id,
    registeredAt: mine?.registeredAt,
  }
}

export async function findEvent(id, manager) {
  const event = await Event.findById(id)
  check(event, 404, 'Event not found.')
  if (manager && manager.role !== 'admin') {
    check(event.organizer.equals(manager._id), 403, 'Only the event organizer can manage this event.')
  }
  return event
}

export function searchTerm(term = '') {
  check(typeof term === 'string' && term.length <= 150, 400, 'Invalid search term.')
  return term.trim().toLowerCase()
}

function validDay(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(value)) return false
  const day = new Date(value)
  return Number.isFinite(day.getTime()) && day.toISOString().startsWith(value)
}

function timestamp(value) {
  const format =
    /^\d{4}-\d\d-\d\dT(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?(?:Z|[+-]\d\d:\d\d)$/
  check(
    typeof value === 'string' &&
      format.test(value) &&
      validDay(value.slice(0, 10)) &&
      Number.isFinite(Date.parse(value)),
    400,
    'Enter a valid date and time including the time zone.',
  )
  return new Date(value)
}

export async function list(req, res) {
  const { search, category, date, period = 'all', manage } = req.query
  const filter = {}
  if (manage !== undefined) {
    check(req.user, 401, 'Sign in to manage events.')
    check(['organizer', 'admin'].includes(req.user.role), 403, 'Management access required.')
    if (req.user.role === 'organizer') filter.organizer = req.user._id
  }
  const term = searchTerm(search)
  if (term) filter.title = new RegExp(term.replace(/[.*+?^$()|[\]\\]/g, '\\$&'), 'i')
  if (category) {
    check(categories.includes(category), 400, 'Choose a valid category.')
    filter.category = category
  }
  check(['past', 'upcoming', 'all'].includes(period), 400, 'Invalid event period.')
  const range = {}
  if (date) {
    check(validDay(date), 400, 'Use a valid calendar date.')
    range.$gte = new Date(date + 'T00:00:00+05:30')
    range.$lt = new Date(range.$gte.getTime() + 86400000)
  }
  const now = new Date()
  if (period === 'past' && (!range.$lt || now < range.$lt)) range.$lt = now
  if (period === 'upcoming' && (!range.$gte || now > range.$gte)) range.$gt = now
  if (Object.keys(range).length) filter.date = range
  const events = await Event.find(filter).sort({ date: period === 'past' ? -1 : 1 })
  res.json({ events: events.map((event) => present(event, req.user)) })
}

export async function detail(req, res) {
  res.json({ event: present(await findEvent(req.params.id), req.user) })
}

function fields(body, previous) {
  check(body && typeof body === 'object' && !Array.isArray(body), 400, 'Provide event details.')
  const values = {}
  for (const key of ['title', 'description', 'category', 'venue']) {
    const value = key in body ? body[key] : previous?.[key]
    check(typeof value === 'string' && value.trim(), 400, 'Enter the event ' + key + '.')
    values[key] = value.trim()
  }
  check(categories.includes(values.category), 400, 'Choose a valid category.')
  values.date = 'date' in body ? timestamp(body.date) : previous?.date
  values.registrationDeadline =
    'registrationDeadline' in body
      ? timestamp(body.registrationDeadline)
      : previous?.registrationDeadline
  check(values.date > new Date(), 400, 'Choose a future event date.')
  check(values.registrationDeadline <= values.date, 400, 'The deadline must be on or before the event.')
  values.capacity = 'capacity' in body ? body.capacity : previous?.capacity
  check(
    Number.isSafeInteger(values.capacity) && values.capacity > 0,
    400,
    'Capacity must be a positive whole number.',
  )
  return values
}

export async function create(req, res) {
  check(
    req.body?.status === undefined || req.body.status === 'active',
    400,
    'New events must be active.',
  )
  const event = await Event.create({ ...fields(req.body), organizer: req.user._id })
  res.status(201).json({ event: present(event, req.user) })
}

export async function update(req, res) {
  const previous = await findEvent(req.params.id, req.user)
  check(
    previous.status === 'active' && previous.date > new Date(),
    400,
    'Only upcoming active events can be changed.',
  )
  const status = req.body?.status
  check(status === undefined || ['active', 'cancelled'].includes(status), 400, 'Invalid event status.')
  const changes = status === 'cancelled' ? { status } : fields(req.body, previous)
  const filter = { _id: previous._id, status: 'active', date: { $gt: new Date() } }
  if (changes.capacity) filter.$expr = { $lte: [activeCount, changes.capacity] }
  const event = await Event.findOneAndUpdate(
    filter,
    { $set: changes },
    { returnDocument: 'after', runValidators: true },
  )
  check(
    event,
    409,
    'Event changed or capacity is below the active registration count. Refresh and try again.',
  )
  res.json({ event: present(event, req.user) })
}
