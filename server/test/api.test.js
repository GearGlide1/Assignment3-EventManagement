import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server-core'
import app from '../app.js'
import User from '../models/User.js'
import Event from '../models/Event.js'

let db, http, base, organizer, other, admin, student, second, third
const password = randomBytes(16).toString('hex')
const day = 86400000
const iso = (offset) => new Date(Date.now() + offset * day).toISOString()
const draft = {
  title: 'Campus Art',
  venue: 'Hall',
  description: 'Exhibition',
  capacity: 2,
  date: iso(5),
  registrationDeadline: iso(4),
  category: 'Cultural',
}

async function request(method, path, token, body, expected) {
  const headers = { 'Content-Type': 'application/json' }
  if (token) headers.Authorization = 'Bearer ' + token
  const response = await fetch(base + path, { method, headers, body: JSON.stringify(body) })
  const data = await response.json()
  if (expected) assert.equal(response.status, expected, path + ' ' + data.message)
  assert.doesNotMatch(JSON.stringify(data), /"password"/)
  return { ...data, status: response.status }
}
const get = (path, token, status = 200) => request('GET', path, token, undefined, status)
const post = (path, token, body, status) => request('POST', path, token, body, status)
const put = (id, token, body, status) => request('PUT', '/events/' + id, token, body, status)
const enroll = (id, token, status) => post('/events/' + id + '/register', token, {}, status)
const cancel = (id, token, status) => request('DELETE', '/registrations/' + id, token, undefined, status)
const create = async (data = {}) =>
  (await post('/events', organizer, { ...draft, ...data }, 201)).event._id

async function account(name, role) {
  const data = { name, email: name.toLowerCase() + '@example.org', password }
  if (!role) return (await post('/auth/register', null, data, 201)).token
  await User.create({ ...data, role })
  return (await post('/auth/login', null, data, 200)).token
}

before(async () => {
  process.env.JWT_SECRET = randomBytes(32).toString('hex')
  db = await MongoMemoryServer.create()
  await mongoose.connect(db.getUri())
  await User.init()
  http = app.listen(0, '127.0.0.1')
  await new Promise((resolve) => http.once('listening', resolve))
  base = 'http://127.0.0.1:' + http.address().port + '/api'
  ;[organizer, other, admin, student, second, third] = await Promise.all([
    account('Owner', 'organizer'),
    account('Other', 'organizer'),
    account('Admin', 'admin'),
    account('Anita'),
    account('Sam'),
    account('Lee'),
  ])
})
after(async () => {
  http?.close()
  await mongoose.disconnect()
  await db?.stop()
})

test('authentication, role protection and IDs', async () => {
  await post('/auth/register', null, { role: 'admin' }, 403)
  await post('/auth/register', null, { name: 'A', email: 'a', password }, 400)
  const login = { email: 'anita@example.org', password }
  await post('/auth/register', null, { ...login, name: 'Someone' }, 409)
  await post('/auth/login', null, { ...login, password: 'wrong' }, 401)
  assert.equal((await post('/auth/login', null, login, 200)).user.role, 'student')
  assert.notEqual((await User.findOne({ email: login.email }).select('+password')).password, password)
  await post('/events', null, draft, 401)
  await post('/events', student, draft, 403)
  await get('/events?manage=1', student, 403)
  await get('/registrations/my', 'invalid', 401)
  await get('/events/bad-id', null, 400)
  await get('/events/' + new mongoose.Types.ObjectId(), null, 404)
  await cancel('bad', student, 400)
})

test('event validation, ownership, admin controls and cancellation', async () => {
  for (const patch of [
    { date: 'bogus' },
    { date: '2030-02-31T12:00Z' },
    { date: iso(-3) },
    { registrationDeadline: iso(6) },
    { capacity: 1.1 },
    { capacity: 0 },
    { venue: '' },
    { category: 'Bad' },
  ]) {
    await post('/events', organizer, { ...draft, ...patch }, 400)
  }
  const id = await create()
  await put(id, other, { venue: 'New' }, 403)
  await put(id, student, { status: 'cancelled' }, 403)
  await get('/events/' + id + '/registrations', other, 403)
  await get('/events/' + id + '/registrations', student, 403)
  await enroll(id, organizer, 403)
  assert.equal((await get('/events?manage=1', other)).events.length, 0)
  assert.equal((await get('/events?manage=1', admin)).events.length, 1)
  assert.equal((await put(id, admin, { venue: 'New' }, 200)).event.venue, 'New')
  await get('/events/' + id + '/registrations', admin)
  await put(id, organizer, { status: 'cancelled' }, 200)
  await enroll(id, student, 400)
  assert.equal((await get('/events/' + id)).event.status, 'cancelled')
})

test('atomic duplicates, roster search, seat release, ownership and re-registration', async () => {
  const id = await create()
  const attempts = await Promise.all(Array.from({ length: 10 }, () => enroll(id, student)))
  assert.equal(attempts.filter((r) => r.status === 201).length, 1)
  assert.equal(attempts.filter((r) => r.status === 409).length, 9)
  await enroll(id, second, 201)
  await put(id, organizer, { capacity: 1 }, 409)
  for (const query of ['NIT', 'ita%40example']) {
    const result = await get('/events/' + id + '/registrations?search=' + query, organizer)
    assert.equal(result.registrations.length, 1)
    assert.equal(result.registrations[0].student.name, 'Anita')
  }
  const [event] = (await get('/registrations/my', student)).events
  assert.equal(event.available, 0)
  await cancel(event.registrationId, second, 404)
  assert.equal((await cancel(event.registrationId, student, 200)).event.available, 1)
  assert.equal((await get('/registrations/my', student)).events.length, 0)
  await enroll(id, student, 201)
})

test('one seat cannot be oversold', async () => {
  const id = await create({ capacity: 1 })
  const results = await Promise.all([student, second, third].map((token) => enroll(id, token)))
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 409, 409])
  assert.equal((await get('/events/' + id)).event.registered, 1)
})

test('deadlines, past events, cancellation window, title, category and IST day', async () => {
  const id = await create({ title: 'Robotics [A]', category: 'Technical', date: '2099-03-01T19:00:00Z' })
  const result = await get(
    '/events?period=upcoming&search=TICS%20%5B&category=Technical&date=2099-03-02',
  )
  assert.deepEqual(
    result.events.map((e) => e._id),
    [id],
  )
  for (const filter of ['date=2099-03-01', 'category=Other', 'search=nonexistent']) {
    assert.equal((await get('/events?' + filter)).events.length, 0)
  }
  await get('/events?date=2030-02-30', null, 400)
  const { event } = await enroll(id, student, 201)
  await put(id, organizer, { registrationDeadline: iso(-1) }, 200)
  await enroll(id, second, 400)
  await cancel(event.registrationId, student, 400)
  await Event.updateOne({ _id: id }, { date: iso(-0.5) })
  await enroll(id, third, 400)
  assert.equal((await get('/events?period=past')).events[0]._id, id)
})
