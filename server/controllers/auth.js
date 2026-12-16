import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { check } from '../middleware/errors.js'

export function credentials(body) {
  const { name, email, password } = body ?? {}
  check(
    typeof name === 'string' && name.trim() && name.trim().length <= 80,
    400,
    'Enter your name (up to 80 characters).',
  )
  check(
    typeof email === 'string' && email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()),
    400,
    'Enter a valid email address.',
  )
  check(
    typeof password === 'string' && password.trim().length >= 8 && Buffer.byteLength(password) <= 72,
    400,
    'Use at least 8 characters and at most 72 bytes for your password.',
  )
  return { name, email: email.trim().toLowerCase(), password }
}

function session(user) {
  const { _id, name, email, role } = user
  const token = jwt.sign({}, process.env.JWT_SECRET, {
    subject: String(_id),
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  })
  return { token, user: { _id, name, email, role } }
}

export async function register(req, res) {
  check(
    req.body?.role === undefined || req.body.role === 'student',
    403,
    'Only student accounts can be created here.',
  )
  const user = await User.create(credentials(req.body))
  res.status(201).json(session(user))
}

export async function login(req, res) {
  const { email, password } = req.body ?? {}
  check(
    typeof email === 'string' && email.trim() && typeof password === 'string' && password,
    400,
    'Enter your email and password.',
  )
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password')
  check(
    user && Buffer.byteLength(password) <= 72 && (await bcrypt.compare(password, user.password)),
    401,
    'Incorrect email or password.',
  )
  res.json(session(user))
}
