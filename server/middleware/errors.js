export function check(condition, status, message) {
  if (!condition) throw Object.assign(new Error(message), { status, public: true })
}

export function errors(error, req, res, next) {
  if (error.public) return res.status(error.status).json({ message: error.message })
  if (error.code === 11000) return res.status(409).json({ message: 'Email already in use.' })
  if (error.type === 'entity.too.large') return res.status(413).json({ message: 'Request too large.' })
  if (error.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON.' })
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ message: 'Check the required fields and their lengths.' })
  }
  console.error('Request failed', error.name, error.code)
  res.status(500).json({ message: 'Could not complete this request. Please try again.' })
}
