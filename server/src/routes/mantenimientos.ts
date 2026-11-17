import { Router } from 'express'
import { prisma } from '../prisma.js'
import { serializeMantenimiento } from '../lib/helpers.js'
import { datosMantenimiento } from '../lib/mantenimientoDatos.js'
import { RESULTADOS } from '../lib/resultados.js'

export const mantenimientosRouter = Router()

/** GET /api/mantenimientos/:id */
mantenimientosRouter.get('/:id', async (req, res) => {
  const id = Number(req.params.id)
  const mantenimiento = await prisma.mantenimiento.findUnique({
    where: { id },
    include: { equipo: true },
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

/** POST /api/mantenimientos/:id/resultado — marca resuelto, sin solución o en revisión. */
mantenimientosRouter.post('/:id/resultado', async (req, res) => {
  const id = Number(req.params.id)
  const resultado = String(req.body?.resultado ?? '')
  if (!(RESULTADOS as readonly string[]).includes(resultado)) {
    return res.status(400).json({ error: 'Resultado no válido' })
  }

  const mantenimiento = await prisma.mantenimiento.update({
    where: { id },
    data: { resultado },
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
