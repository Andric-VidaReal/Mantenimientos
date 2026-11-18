import { Router } from 'express'
import { prisma } from '../prisma.js'
import { serializeMantenimiento } from '../lib/helpers.js'
import { datosMantenimiento } from '../lib/mantenimientoDatos.js'

export const equiposRouter = Router()

/** GET /api/equipos?q= — lista con cantidad, último mantenimiento y costo acumulado. */
equiposRouter.get('/', async (req, res) => {
  const q = String(req.query.q ?? '').trim()

  const equipos = await prisma.equipo.findMany({
    where: q
      ? {
          OR: [
            { numeroSerie: { contains: q } },
            { tipo: { contains: q } },
            { marca: { contains: q } },
            { modelo: { contains: q } },
          ],
        }
      : undefined,
    orderBy: { createdAt: 'desc' },
    take: 300,
    include: {
      _count: { select: { mantenimientos: true } },
      mantenimientos: { orderBy: { fecha: 'desc' }, take: 1 },
    },
  })

  const sumas = await prisma.mantenimiento.groupBy({
    by: ['equipoId'],
    _sum: { costoManoObra: true, costoRepuestos: true, costoEnvio: true },
  })
  const costos = new Map(
    sumas.map((s) => [
      s.equipoId,
      (s._sum.costoManoObra ?? 0) + (s._sum.costoRepuestos ?? 0) + (s._sum.costoEnvio ?? 0),
    ]),
  )

  res.json(
    equipos.map(({ _count, mantenimientos, ...equipo }) => ({
      ...equipo,
      cantidad: _count.mantenimientos,
      ultimo: mantenimientos[0] ? serializeMantenimiento(mantenimientos[0]) : null,
      costoTotal: costos.get(equipo.id) ?? 0,
    })),
  )
})

/** GET /api/equipos/:id — ficha del equipo con todo su historial. */
equiposRouter.get('/:id', async (req, res) => {
  const id = Number(req.params.id)
  const equipo = await prisma.equipo.findUnique({
    where: { id },
    include: { mantenimientos: { orderBy: { fecha: 'desc' } } },
  })
  if (!equipo) return res.status(404).json({ error: 'Equipo no encontrado' })

  const mantenimientos = equipo.mantenimientos.map(serializeMantenimiento)
  res.json({
    ...equipo,
    mantenimientos,
    totales: {
      cantidad: mantenimientos.length,
      costoTotal: mantenimientos.reduce((sum, m) => sum + m.total, 0),
    },
  })
})

/** POST /api/equipos — solo el número de serie es obligatorio. */
equiposRouter.post('/', async (req, res) => {
  const numeroSerie = String(req.body?.numeroSerie ?? '').trim()
  if (!numeroSerie) return res.status(400).json({ error: 'El número de serie es obligatorio' })

  const existente = await prisma.equipo.findUnique({ where: { numeroSerie } })
  if (existente) {
    return res.status(409).json({ error: 'Ese número de serie ya está registrado', equipoId: existente.id })
  }

  const equipo = await prisma.equipo.create({
    data: {
      numeroSerie,
      tipo: String(req.body?.tipo ?? '').trim() || 'Laptop',
      marca: req.body?.marca ? String(req.body.marca).trim() : null,
      modelo: req.body?.modelo ? String(req.body.modelo).trim() : null,
      notas: req.body?.notas ? String(req.body.notas) : null,
    },
  })
  res.status(201).json(equipo)
})

/** PATCH /api/equipos/:id — datos de la ficha. */
equiposRouter.patch('/:id', async (req, res) => {
  const id = Number(req.params.id)
  const data: any = {}

  for (const field of ['tipo', 'marca', 'modelo', 'notas']) {
    if (req.body?.[field] !== undefined) data[field] = req.body[field] || null
  }

  if (req.body?.numeroSerie !== undefined) {
    const numeroSerie = String(req.body.numeroSerie).trim()
    if (!numeroSerie) return res.status(400).json({ error: 'El número de serie no puede quedar vacío' })
    data.numeroSerie = numeroSerie
  }

  try {
    const equipo = await prisma.equipo.update({ where: { id }, data })
    res.json(equipo)
  } catch (e: any) {
    if (e?.code === 'P2002') {
      return res.status(409).json({ error: 'Ese número de serie ya está registrado' })
    }
    throw e
  }
})

/** DELETE /api/equipos/:id — borra el equipo y todo su historial. */
equiposRouter.delete('/:id', async (req, res) => {
  const id = Number(req.params.id)
  try {
    await prisma.equipo.delete({ where: { id } })
    res.json({ ok: true })
  } catch (e: any) {
    if (e?.code === 'P2025') return res.status(404).json({ error: 'Equipo no encontrado' })
    throw e
  }
})

/** POST /api/equipos/:id/mantenimientos — abre un mantenimiento nuevo. */
equiposRouter.post('/:id/mantenimientos', async (req, res) => {
  const equipoId = Number(req.params.id)
  const equipo = await prisma.equipo.findUnique({ where: { id: equipoId } })
  if (!equipo) return res.status(404).json({ error: 'Equipo no encontrado' })

  const mantenimiento = await prisma.mantenimiento.create({
    data: { equipoId, ...datosMantenimiento(req.body ?? {}) },
    include: { equipo: true },
  })
  res.status(201).json(serializeMantenimiento(mantenimiento))
})
