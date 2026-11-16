import { Router } from 'express'
import { prisma } from '../prisma.js'

export const clientesRouter = Router()

clientesRouter.get('/', async (req, res) => {
  const q = String(req.query.q ?? '').trim()
  const clientes = await prisma.cliente.findMany({
    where: q
      ? {
          OR: [
            { nombre: { contains: q } },
            { telefono: { contains: q } },
            { email: { contains: q } },
          ],
        }
      : undefined,
    orderBy: { nombre: 'asc' },
    include: { _count: { select: { equipos: true, tickets: true } } },
    take: 200,
  })
  res.json(clientes)
})

clientesRouter.get('/:id', async (req, res) => {
  const id = Number(req.params.id)
  const cliente = await prisma.cliente.findUnique({
    where: { id },
    include: {
      equipos: { include: { _count: { select: { tickets: true } } } },
      tickets: { orderBy: { fechaIngreso: 'desc' }, include: { equipo: true } },
    },
  })
  if (!cliente) return res.status(404).json({ error: 'Cliente no encontrado' })
  res.json(cliente)
})

clientesRouter.post('/', async (req, res) => {
  const nombre = String(req.body?.nombre ?? '').trim()
  if (!nombre) return res.status(400).json({ error: 'El nombre es obligatorio' })
  const cliente = await prisma.cliente.create({
    data: {
      nombre,
      telefono: req.body?.telefono || null,
      email: req.body?.email || null,
      notas: req.body?.notas || null,
    },
  })
  res.status(201).json(cliente)
})

clientesRouter.patch('/:id', async (req, res) => {
  const id = Number(req.params.id)
  const data: any = {}
  for (const field of ['nombre', 'telefono', 'email', 'notas']) {
    if (req.body?.[field] !== undefined) data[field] = req.body[field]
  }
  const cliente = await prisma.cliente.update({ where: { id }, data })
  res.json(cliente)
})
