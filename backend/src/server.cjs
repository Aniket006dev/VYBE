require('dotenv').config()
const mongoose = require('mongoose')
const app = require('./app.cjs')

const port = Number(process.env.PORT || 4000)
const mongoUri = process.env.MONGODB_URI

if (!mongoUri) {
  console.error('MONGODB_URI is required')
  process.exit(1)
}
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('JWT_SECRET must be configured with at least 32 characters')
  process.exit(1)
}

mongoose.connect(mongoUri)
  .then(() => app.listen(port, () => console.log(`VYBE API listening on port ${port}`)))
  .catch((error) => {
    console.error('Could not connect to MongoDB:', error.message)
    process.exit(1)
  })
