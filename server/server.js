import { connect } from './config/database.js'
import app from './app.js'
import User from './models/User.js'

try {
  await connect()
  await User.init()
  const port = process.env.PORT || 3000
  app.listen(port, () => console.log('CampusMeet API listening on port ' + port))
} catch (error) {
  console.error('Startup failed. Check server/.env and MongoDB access.', error.name, error.code || '')
  process.exit(1)
}
