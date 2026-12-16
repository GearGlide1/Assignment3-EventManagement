import { connect } from '../config/database.js'
import mongoose from 'mongoose'
import User from '../models/User.js'
import { seedEvents } from './seedEvents.js'
import { credentials } from '../controllers/auth.js'

async function seedAccounts() {
  const accounts = ['organizer', 'admin'].map((role) => {
    const prefix = role.toUpperCase()
    const data = credentials({
      name: role === 'admin' ? 'Campus Admin' : 'Campus Organizer',
      email: process.env[prefix + '_EMAIL'],
      password: process.env[prefix + '_PASSWORD'],
    })
    return { ...data, role }
  })
  if (accounts[0].email === accounts[1].email) throw new Error()
  await connect()
  await User.init()
  for (const account of accounts) {
    const existing = await User.findOne({ email: account.email })
    if (existing && existing.role !== account.role) throw new Error()
    if (!existing) await User.create(account)
  }
  return User.findOne({ email: accounts[0].email })
}

try {
  const organizer = await seedAccounts()
  if (process.argv.includes('--events')) await seedEvents(organizer)
  console.log('Seed complete. Existing accounts and passwords were preserved.')
} catch (error) {
  console.error(
    'Seed failed. Check database access, distinct staff emails, roles and passwords.',
    error.public ? error.message : '',
  )
  process.exitCode = 1
} finally {
  await mongoose.disconnect()
}
