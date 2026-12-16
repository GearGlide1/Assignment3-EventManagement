import dotenv from 'dotenv'
import mongoose from 'mongoose'
import { fileURLToPath } from 'node:url'

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)), quiet: true })

export async function connect() {
  if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    throw new Error('Missing configuration')
  }
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 })
}
