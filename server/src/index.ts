import express from 'express'
import cors from 'cors'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { equiposRouter } from './routes/equipos.js'
import { mantenimientosRouter } from './routes/mantenimientos.js'
import { dashboardRouter } from './routes/dashboard.js'
import { usuariosRouter } from './routes/usuarios.js'
import {
  empresasRouter,
  localizacionesRouter,
  departamentosRouter,
  fabricantesRouter,
  proveedoresRouter,
  categoriasRouter,
  modelosRouter,
  estadosRouter,
} from './routes/catalogos.js'
import {
  licenciasRouter,
  accesoriosRouter,
  consumiblesRouter,
  componentesRouter,
} from './routes/inventario.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const app = express()
app.use(cors())
app.use(express.json({ limit: '20mb' }))

app.get('/api/health', (_req, res) => res.json({ ok: true, fecha: new Date().toISOString() }))

app.use('/api/equipos', equiposRouter)
app.use('/api/mantenimientos', mantenimientosRouter)
app.use('/api/dashboard', dashboardRouter)
app.use('/api/usuarios', usuariosRouter)
app.use('/api/empresas', empresasRouter)
app.use('/api/localizaciones', localizacionesRouter)
app.use('/api/departamentos', departamentosRouter)
app.use('/api/fabricantes', fabricantesRouter)
app.use('/api/proveedores', proveedoresRouter)
app.use('/api/categorias', categoriasRouter)
app.use('/api/modelos', modelosRouter)
app.use('/api/estados', estadosRouter)
app.use('/api/licencias', licenciasRouter)
app.use('/api/accesorios', accesoriosRouter)
app.use('/api/consumibles', consumiblesRouter)
app.use('/api/componentes', componentesRouter)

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
