import { Router } from 'express'
import { prisma } from '../prisma.js'

export const usuariosRouter = Router()

const include = {
  departamento: { select: { id: true, nombre: true } },
  localizacion: { select: { id: true, nombre: true } },
  responsable: { select: { id: true, nombre: true } },
  _count: { select: { equiposAsignados: true } },
}

function datos(body: any) {
  const data: Record<string, unknown> = {}

  for (const campo of ['usuario', 'email', 'puesto', 'telefono', 'numeroEmpleado', 'notas']) {
    if (body[campo] !== undefined) {
      const valor = body[campo]
      data[campo] = valor === '' || valor === null ? null : String(valor).trim() || null
    }
  }

  for (const campo of ['departamentoId', 'localizacionId', 'responsableId']) {
    if (body[campo] !== undefined) {
      data[campo] = body[campo] === '' || body[campo] === null ? null : Number(body[campo])
    }
  }

  if (body.activo !== undefined) data.activo = Boolean(body.activo)

  return data
}

/** GET /api/usuarios?q= */
usuariosRouter.get('/', async (req, res) => {
  const q = String(req.query.q ?? '').trim()
  const filas = await prisma.usuario.findMany({
    where: q
      ? {
          OR: [
            { nombre: { contains: q } },
            { usuario: { contains: q } },
            { email: { contains: q } },
            { puesto: { contains: q } },
          ],
        }
      : undefined,
    orderBy: { nombre: 'asc' },
    include,
  })
  res.json(filas)
})

/** GET /api/usuarios/:id — ficha con los equipos que tiene asignados. */
usuariosRouter.get('/:id', async (req, res) => {
  const fila = await prisma.usuario.findUnique({
    where: { id: Number(req.params.id) },
    include: {
      ...include,
      equiposAsignados: {
        select: {
          id: true,
          numeroSerie: true,
          etiqueta: true,
          tipo: true,
          marca: true,
          modelo: true,
        },
      },
    },
  })
  if (!fila) return res.status(404).json({ error: 'Usuario no encontrado' })
  res.json(fila)
})

usuariosRouter.post('/', async (req, res) => {
  const nombre = String(req.body?.nombre ?? '').trim()
  if (!nombre) return res.status(400).json({ error: 'El nombre es obligatorio' })

  try {
    const fila = await prisma.usuario.create({
      data: { ...datos(req.body ?? {}), nombre, activo: req.body?.activo ?? true },
      include,
    })
    res.status(201).json(fila)
  } catch (e: any) {
    if (e?.code === 'P2002') {
      return res.status(409).json({ error: 'Ese nombre de usuario ya está en uso' })
    }
    throw e
  }
})

usuariosRouter.patch('/:id', async (req, res) => {
  const data = datos(req.body ?? {})
  if (req.body?.nombre !== undefined) {
    const nombre = String(req.body.nombre).trim()
    if (!nombre) return res.status(400).json({ error: 'El nombre no puede quedar vacío' })
    data.nombre = nombre
  }

  try {
    const fila = await prisma.usuario.update({
      where: { id: Number(req.params.id) },
      data,
      include,
    })
    res.json(fila)
  } catch (e: any) {
    if (e?.code === 'P2002') {
      return res.status(409).json({ error: 'Ese nombre de usuario ya está en uso' })
    }
    if (e?.code === 'P2025') return res.status(404).json({ error: 'Usuario no encontrado' })
    throw e
  }
})

usuariosRouter.delete('/:id', async (req, res) => {
  try {
    await prisma.usuario.delete({ where: { id: Number(req.params.id) } })
    res.json({ ok: true })
  } catch (e: any) {
    if (e?.code === 'P2025') return res.status(404).json({ error: 'Usuario no encontrado' })
    throw e
  }
})
