import { Router } from 'express'
import { isObjectIdOrHexString } from 'mongoose'
import { login, register } from '../controllers/auth.js'
import { create, list, detail, update } from '../controllers/events.js'
import { enroll, mine, cancel, roster } from '../controllers/registrations.js'
import { allow, identify } from '../middleware/auth.js'
import { check } from '../middleware/errors.js'

const api = Router()
const manager = allow('organizer', 'admin')
const student = allow('student')

api.param('id', (req, res, next, id) => {
  check(isObjectIdOrHexString(id), 400, 'Invalid ID.')
  next()
})
api.post('/auth/register', register)
api.post('/auth/login', login)
api.use(identify)
api.get('/events', list)
api.post('/events', manager, create)
api.get('/events/:id', detail)
api.put('/events/:id', manager, update)
api.post('/events/:id/register', student, enroll)
api.get('/events/:id/registrations', manager, roster)
api.get('/registrations/my', student, mine)
api.delete('/registrations/:id', student, cancel)

export default api
