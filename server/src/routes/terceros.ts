import { Router } from 'express'
import { prisma } from '../prisma.js'

export const tercerosRouter = Router()

tercerosRouter.get('/', async (req, res) => {
  const q = String(req.query.q ?? '').trim()
  const terceros = await prisma.tercero.findMany({
    where: q
      ? {
          OR: [
            { nombre: { contains: q } },
            { contacto: { contains: q } },
            { telefono: { contains: q } },
          ],
        }
      : undefined,
    orderBy: { nombre: 'asc' },
    include: { _count: { select: { traslados: true } } },
  })
  res.json(terceros)
})

tercerosRouter.post('/', async (req, res) => {
  const nombre = String(req.body?.nombre ?? '').trim()
  if (!nombre) return res.status(400).json({ error: 'El nombre es obligatorio' })

  const existente = await prisma.tercero.findFirst({ where: { nombre } })
  if (existente) return res.status(409).json({ error: 'Ya existe un tercero con ese nombre' })

  const tercero = await prisma.tercero.create({
    data: {
      nombre,
      contacto: req.body?.contacto || null,
      telefono: req.body?.telefono || null,
      notas: req.body?.notas || null,
    },
  })
  res.status(201).json(tercero)
})

tercerosRouter.patch('/:id', async (req, res) => {
  const id = Number(req.params.id)
  const data: any = {}
  for (const field of ['nombre', 'contacto', 'telefono', 'notas']) {
    if (req.body?.[field] !== undefined) data[field] = req.body[field]
  }
  const tercero = await prisma.tercero.update({ where: { id }, data })
  res.json(tercero)
})
