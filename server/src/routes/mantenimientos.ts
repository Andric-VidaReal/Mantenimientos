import { Router } from 'express'
import { prisma } from '../prisma.js'
import { serializeMantenimiento } from '../lib/helpers.js'
import { datosMantenimiento } from '../lib/mantenimientoDatos.js'
import { RESULTADOS } from '../lib/resultados.js'

export const mantenimientosRouter = Router()

/** GET /api/mantenimientos/destinos — talleres usados antes (para sugerir). */
mantenimientosRouter.get('/destinos', async (_req, res) => {
  const filas = await prisma.mantenimiento.findMany({
    where: { enviadoA: { not: null } },
    select: { enviadoA: true },
    orderBy: { enviadoA: 'asc' },
  })
  const destinos = [...new Set(filas.map((f) => f.enviadoA).filter(Boolean))]
  res.json(destinos)
})

/** GET /api/mantenimientos/externos?estado=fuera|retornados|todos */
mantenimientosRouter.get('/externos', async (req, res) => {
  const estado = String(req.query.estado ?? 'todos')
  const filas = await prisma.mantenimiento.findMany({
    where: { enviadoA: { not: null } },
    include: { equipo: true },
    orderBy: [{ fechaEnvio: 'desc' }, { fecha: 'desc' }],
  })

  const lista = filas.map(serializeMantenimiento)
  const items = lista.filter((m) => {
    const fuera = m.resultado === 'EN_PROCESO' && m.fechaEnvio && !m.fechaRetorno
    if (estado === 'fuera') return Boolean(fuera)
    if (estado === 'retornados') return Boolean(m.fechaRetorno)
    return true
  })

  res.json({
    items,
    destinos: [...new Set(lista.map((m) => m.enviadoA).filter(Boolean))],
    totales: {
      todos: lista.length,
      fuera: lista.filter(
        (m) => m.resultado === 'EN_PROCESO' && m.fechaEnvio && !m.fechaRetorno,
      ).length,
      retornados: lista.filter((m) => m.fechaRetorno).length,
    },
  })
})

/** GET /api/mantenimientos?q=&tipo=&equipoId= — listado general. */
mantenimientosRouter.get('/', async (req, res) => {
  const q = String(req.query.q ?? '').trim()
  const tipo = String(req.query.tipo ?? '').trim()
  const equipoId = req.query.equipoId ? Number(req.query.equipoId) : null

  const where: any = {}
  if (equipoId) where.equipoId = equipoId
  if (tipo) where.tipoMantenimiento = tipo
  if (q) {
    where.OR = [
      { titulo: { contains: q } },
      { notas: { contains: q } },
      { equipo: { numeroSerie: { contains: q } } },
      { equipo: { etiqueta: { contains: q } } },
    ]
  }

  const filas = await prisma.mantenimiento.findMany({
    where,
    include: {
      equipo: {
        include: {
          estado: true,
          categoria: { select: { id: true, nombre: true } },
          localizacion: { select: { id: true, nombre: true } },
        },
      },
      proveedor: { select: { id: true, nombre: true } },
    },
    orderBy: { fecha: 'desc' },
    take: 500,
  })

  res.json(filas.map(serializeMantenimiento))
})

/** GET /api/mantenimientos/:id */
mantenimientosRouter.get('/:id', async (req, res) => {
  const id = Number(req.params.id)
  const mantenimiento = await prisma.mantenimiento.findUnique({
    where: { id },
    include: { equipo: true, proveedor: true },
  })
  if (!mantenimiento) return res.status(404).json({ error: 'Mantenimiento no encontrado' })
  res.json(serializeMantenimiento(mantenimiento))
})

/** PATCH /api/mantenimientos/:id */
mantenimientosRouter.patch('/:id', async (req, res) => {
  const id = Number(req.params.id)
  const mantenimiento = await prisma.mantenimiento.update({
    where: { id },
    data: datosMantenimiento(req.body ?? {}),
    include: { equipo: true },
  })
  res.json(serializeMantenimiento(mantenimiento))
})

/** POST /api/mantenimientos/:id/revision — marca que ya se empezó a revisar. */
mantenimientosRouter.post('/:id/revision', async (req, res) => {
  const id = Number(req.params.id)
  const actual = await prisma.mantenimiento.findUnique({ where: { id } })
  if (!actual) return res.status(404).json({ error: 'Mantenimiento no encontrado' })

  const mantenimiento = await prisma.mantenimiento.update({
    where: { id },
    data: { fechaRevision: actual.fechaRevision ?? new Date() },
    include: { equipo: true },
  })
  res.json(serializeMantenimiento(mantenimiento))
})

/** POST /api/mantenimientos/:id/resultado — resuelto, sin solución o reabrir. */
mantenimientosRouter.post('/:id/resultado', async (req, res) => {
  const id = Number(req.params.id)
  const resultado = String(req.body?.resultado ?? '')
  if (!(RESULTADOS as readonly string[]).includes(resultado)) {
    return res.status(400).json({ error: 'Resultado no válido' })
  }

  const actual = await prisma.mantenimiento.findUnique({ where: { id } })
  if (!actual) return res.status(404).json({ error: 'Mantenimiento no encontrado' })

  const data: any = { resultado }
  if (resultado === 'EN_PROCESO') {
    data.fechaCierre = null
  } else {
    data.fechaCierre = new Date()
    data.fechaRevision = actual.fechaRevision ?? new Date()
  }

  const mantenimiento = await prisma.mantenimiento.update({
    where: { id },
    data,
    include: { equipo: true },
  })
  res.json(serializeMantenimiento(mantenimiento))
})

/** DELETE /api/mantenimientos/:id */
mantenimientosRouter.delete('/:id', async (req, res) => {
  const id = Number(req.params.id)
  await prisma.mantenimiento.delete({ where: { id } })
  res.json({ ok: true })
})
