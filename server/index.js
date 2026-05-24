import { fileURLToPath } from 'url'
import { dirname, resolve } from 'path'
import dotenv from 'dotenv'

// ESM-safe path to .env — always resolves relative to this file
const __dirname = dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: resolve(__dirname, '..', '.env'), override: true })

import express from 'express'
import cors from 'cors'
import generateRoute   from './routes/generate.js'
import feedRoute       from './routes/feed.js'
import challengeRoute  from './routes/challenge.js'
import importRoute     from './routes/import.js'

const app = express()
const PORT = process.env.PORT || 3001

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  ...(process.env.ALLOWED_ORIGIN ? [process.env.ALLOWED_ORIGIN] : []),
]
app.use(cors({ origin: allowedOrigins }))
app.use(express.json())
app.use('/api', generateRoute)
app.use('/api', feedRoute)
app.use('/api', challengeRoute)
app.use('/api', importRoute)

app.listen(PORT, () => {
  console.log(`Lumio server running on :${PORT}`)
  console.log(`API key loaded: ${!!process.env.ANTHROPIC_API_KEY}`)
})
