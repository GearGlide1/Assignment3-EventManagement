import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { check } from './errors.js'

export async function identify(req, res, next) {
  const header = req.get('authorization')
  if (!header) return next()
  let id
  try {
    if (!header.startsWith('Bearer ')) throw new Error()
    id = jwt.verify(header.slice(7), process.env.JWT_SECRET, { algorithms: ['HS256'] }).sub
  } catch {
    check(false, 401, 'Session expired. Please sign in again.')
  }
  req.user = await User.findById(id)
  check(req.user, 401, 'Please sign in again.')
  next()
}

export function allow(...roles) {
  return (req, res, next) => {
    check(req.user, 401, 'Sign in to continue.')
    check(roles.includes(req.user.role), 403, 'Your role cannot perform this action.')
    next()
  }
}
