import express from 'express'
import cors from 'cors'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { clientesRouter } from './routes/clientes.js'
import { equiposRouter } from './routes/equipos.js'
import { ticketsRouter } from './routes/tickets.js'
import { dashboardRouter } from './routes/dashboard.js'
import { dataRouter } from './routes/data.js'
import { tercerosRouter } from './routes/terceros.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const app = express()
app.use(cors())
app.use(express.json({ limit: '20mb' }))

app.get('/api/health', (_req, res) => res.json({ ok: true, fecha: new Date().toISOString() }))
app.use('/api/clientes', clientesRouter)
app.use('/api/equipos', equiposRouter)
app.use('/api/tickets', ticketsRouter)
app.use('/api/terceros', tercerosRouter)
app.use('/api/dashboard', dashboardRouter)
app.use('/api', dataRouter)

// En producción el mismo servidor entrega el frontend compilado (client/dist).
const clientDist = path.resolve(__dirname, '../../client/dist')
if (existsSync(clientDist)) {
  app.use(express.static(clientDist))
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api')) return next()
    res.sendFile(path.join(clientDist, 'index.html'))
  })
}

app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err)
  res.status(500).json({ error: err?.message ?? 'Error interno del servidor' })
})

const PORT = Number(process.env.PORT ?? 4000)
app.listen(PORT, () => {
  console.log(`API escuchando en http://localhost:${PORT}`)
})
