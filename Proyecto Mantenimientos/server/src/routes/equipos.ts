import { Router } from 'express'
import { prisma } from '../prisma.js'

export const equiposRouter = Router()

/**
 * Búsqueda rápida usada por el formulario de nuevo ticket.
 * GET /api/equipos/lookup?sn=ABC123
 */
equiposRouter.get('/lookup', async (req, res) => {
  const sn = String(req.query.sn ?? '').trim()
  if (!sn) return res.json(null)
  const equipo = await prisma.equipo.findUnique({
    where: { numeroSerie: sn },
    include: {
      cliente: true,
      _count: { select: { tickets: true } },
      tickets: {
        orderBy: { fechaIngreso: 'desc' },
        take: 5,
        select: {
          id: true,
          numero: true,
          estado: true,
          fechaIngreso: true,
          problemaReportado: true,
        },
      },
    },
  })
  res.json(equipo)
})

equiposRouter.get('/', async (req, res) => {
  const q = String(req.query.q ?? '').trim()
  const equipos = await prisma.equipo.findMany({
    where: q
      ? {
          OR: [
            { numeroSerie: { contains: q } },
            { marca: { contains: q } },
            { modelo: { contains: q } },
            { cliente: { is: { nombre: { contains: q } } } },
          ],
        }
      : undefined,
    orderBy: { createdAt: 'desc' },
    include: {
      cliente: true,
      _count: { select: { tickets: true } },
      tickets: {
        orderBy: { fechaIngreso: 'desc' },
        take: 1,
        select: { numero: true, estado: true, fechaIngreso: true },
      },
    },
    take: 200,
  })
  res.json(equipos)
})

equiposRouter.get('/:id', async (req, res) => {
  const id = Number(req.params.id)
  const equipo = await prisma.equipo.findUnique({
    where: { id },
    include: {
      cliente: true,
      tickets: {
        orderBy: { fechaIngreso: 'desc' },
        include: { repuestos: true, cliente: true },
      },
    },
  })
  if (!equipo) return res.status(404).json({ error: 'Equipo no encontrado' })
  res.json(equipo)
})

equiposRouter.post('/', async (req, res) => {
  const numeroSerie = String(req.body?.numeroSerie ?? '').trim()
  const marca = String(req.body?.marca ?? '').trim()
  const modelo = String(req.body?.modelo ?? '').trim()
  if (!numeroSerie || !marca || !modelo) {
    return res.status(400).json({ error: 'Número de serie, marca y modelo son obligatorios' })
  }
  const equipo = await prisma.equipo.create({
    data: {
      numeroSerie,
      marca,
      modelo,
      tipo: req.body?.tipo || 'Laptop',
      notas: req.body?.notas || null,
      clienteId: req.body?.clienteId ? Number(req.body.clienteId) : null,
    },
  })
  res.status(201).json(equipo)
})

equiposRouter.patch('/:id', async (req, res) => {
  const id = Number(req.params.id)
  const data: any = {}
  for (const field of ['numeroSerie', 'marca', 'modelo', 'tipo', 'notas']) {
    if (req.body?.[field] !== undefined) data[field] = req.body[field]
  }
  if (req.body?.clienteId !== undefined) {
    data.clienteId = req.body.clienteId ? Number(req.body.clienteId) : null
  }
  const equipo = await prisma.equipo.update({ where: { id }, data })
  res.json(equipo)
})
