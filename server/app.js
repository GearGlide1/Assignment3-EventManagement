import express from 'express'
import cors from 'cors'
import api from './routes/api.js'
import { errors } from './middleware/errors.js'

const app = express()
app.disable('x-powered-by')
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }))
app.use(express.json({ limit: '40kb' }))
app.use('/api', api)
app.use((req, res) => res.status(404).json({ message: 'Route not found.' }))
app.use(errors)
export default app
