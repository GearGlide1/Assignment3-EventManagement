import { randomBytes } from 'node:crypto'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { once } from 'node:events'
import express from 'express'
import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server-core'
import app from '../app.js'
import User from '../models/User.js'
import Event from '../models/Event.js'
import { seedEvents } from './seedEvents.js'

const client = fileURLToPath(new URL('../../client/dist/', import.meta.url))
if (!existsSync(client + 'index.html')) {
  console.error('Build the client first. Run npm run build in the client directory.')
  process.exit(1)
}

// This entry point never loads server/.env or connects to the configured Atlas database.
process.env.JWT_SECRET = randomBytes(48).toString('hex')
process.env.JWT_EXPIRES_IN = '1d'
const database = await MongoMemoryServer.create()
let server

async function stop() {
  server?.close()
  await mongoose.disconnect()
  await database.stop()
}

try {
  await mongoose.connect(database.getUri('campusmeet_review'))
  const [admin, organizer] = await User.create([
    { name: 'Demo Admin', role: 'admin', email: 'admin@demo.example', password: 'ReviewAdmin26!' },
    { name: 'Demo Organizer', role: 'organizer', email: 'organizer@demo.example', password: 'ReviewEvents26!' },
    { name: 'Demo Student', role: 'student', email: 'student@demo.example', password: 'ReviewStudent26!' },
  ])
  await seedEvents(organizer)
  await Event.updateOne({ title: 'Campus Club Meetup' }, { organizer: admin._id })

  const site = express()
  site.use(express.static(client))
  site.get('/{*path}', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next()
    res.sendFile(client + 'index.html')
  })
  site.use(app)
  server = site.listen(5182, '127.0.0.1')
  await once(server, 'listening')
  console.log('Mentor demo ready at http://127.0.0.1:5182/login')
  console.log('See README.md for the demo logins. Press Ctrl+C to discard this session.')
  process.once('SIGINT', stop)
  process.once('SIGTERM', stop)
} catch (error) {
  await stop()
  console.error('Could not start the mentor demo.', error.code || error.name)
  process.exitCode = 1
}
