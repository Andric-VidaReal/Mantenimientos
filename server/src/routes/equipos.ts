import { Router } from 'express'
import { prisma } from '../prisma.js'
import { serializeMantenimiento, parseDate, num } from '../lib/helpers.js'
import { datosMantenimiento } from '../lib/mantenimientoDatos.js'

export const equiposRouter = Router()

const includeLista = {
  estado: true,
  categoria: { select: { id: true, nombre: true } },
  localizacion: { select: { id: true, nombre: true } },
  asignadoUsuario: { select: { id: true, nombre: true } },
  modeloEquipo: {
    include: { fabricante: { select: { id: true, nombre: true } } },
  },
  _count: { select: { mantenimientos: true } },
  mantenimientos: { orderBy: { fecha: 'desc' as const }, take: 1 },
}

const CAMPOS_TEXTO = [
  'etiqueta',
  'tipo',
  'marca',
  'modelo',
  'numeroOrden',
  'os',
  'ram',
  'cpu',
  'gpu',
  'almacenamiento',
  'perfil',
  'responsable',
  'notas',
]

const CAMPOS_NUMERO = [
  'modeloEquipoId',
  'categoriaId',
  'estadoId',
  'empresaId',
  'localizacionId',
  'proveedorId',
  'asignadoUsuarioId',
  'asignadoLocalizacionId',
  'garantiaMeses',
  'eolMeses',
  'anio',
]

/** Si se elige un modelo del catálogo, se sincronizan los textos heredados. */
async function sincronizarModelo(data: any) {
  if (data.modeloEquipoId === undefined) return
  if (!data.modeloEquipoId) return

  const modelo = await prisma.modelo.findUnique({
    where: { id: Number(data.modeloEquipoId) },
    include: { fabricante: true, categoria: true },
  })
  if (!modelo) return

  data.modelo = modelo.nombre
  if (modelo.fabricante?.nombre) data.marca = modelo.fabricante.nombre
  if (modelo.categoria?.nombre && !data.categoriaId) {
    data.categoriaId = modelo.categoria.id
    data.tipo = modelo.categoria.nombre
  }
  if (modelo.eolMeses && data.eolMeses === undefined) data.eolMeses = modelo.eolMeses
}

/** Mantiene el texto "tipo" alineado con la categoría elegida. */
async function sincronizarCategoria(data: any) {
  if (!data.categoriaId) return
  const categoria = await prisma.categoria.findUnique({ where: { id: Number(data.categoriaId) } })
  if (categoria) data.tipo = categoria.nombre
}

function datosEquipo(body: any) {
  const data: any = {}

  for (const campo of CAMPOS_TEXTO) {
    if (body[campo] !== undefined) {
      const valor = body[campo]
      data[campo] = valor === '' || valor === null ? null : String(valor).trim() || null
    }
  }

  for (const campo of CAMPOS_NUMERO) {
    if (body[campo] !== undefined) {
      data[campo] = body[campo] === '' || body[campo] === null ? null : Number(body[campo])
    }
  }

  if (body.fechaCompra !== undefined) data.fechaCompra = parseDate(body.fechaCompra)
  if (body.costoCompra !== undefined) {
    data.costoCompra = body.costoCompra === '' || body.costoCompra === null ? null : num(body.costoCompra)
  }
  if (body.activo !== undefined) data.activo = Boolean(body.activo)

  return data
}

/** GET /api/equipos?q=&estadoId=&categoriaId=&localizacionId=&empresaId= */
equiposRouter.get('/', async (req, res) => {
  const q = String(req.query.q ?? '').trim()
  const where: any = {}

  if (q) {
    where.OR = [
      { numeroSerie: { contains: q } },
      { etiqueta: { contains: q } },
      { tipo: { contains: q } },
      { marca: { contains: q } },
      { modelo: { contains: q } },
      { asignadoUsuario: { nombre: { contains: q } } },
      { localizacion: { nombre: { contains: q } } },
    ]
  }

  for (const [param, campo] of [
    ['estadoId', 'estadoId'],
    ['categoriaId', 'categoriaId'],
    ['localizacionId', 'localizacionId'],
    ['empresaId', 'empresaId'],
  ]) {
    const valor = req.query[param]
    if (valor) where[campo] = Number(valor)
  }

  const equipos = await prisma.equipo.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 500,
    include: includeLista,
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

/** GET /api/equipos/:id — ficha completa con historial. */
equiposRouter.get('/:id', async (req, res) => {
  const id = Number(req.params.id)
  const equipo = await prisma.equipo.findUnique({
    where: { id },
    include: {
      estado: true,
      categoria: true,
      empresa: true,
      localizacion: true,
      proveedor: true,
      asignadoUsuario: true,
      asignadoLocalizacion: true,
      modeloEquipo: { include: { fabricante: true, categoria: true } },
      mantenimientos: { orderBy: { fecha: 'desc' }, include: { proveedor: true } },
    },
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

/** POST /api/equipos — requiere etiqueta o número de serie. */
equiposRouter.post('/', async (req, res) => {
  const body = req.body ?? {}
  const numeroSerie = String(body.numeroSerie ?? '').trim()
  const etiqueta = String(body.etiqueta ?? '').trim()

  if (!numeroSerie && !etiqueta) {
    return res.status(400).json({ error: 'Escribe la etiqueta o el número de serie' })
  }

  const data: any = datosEquipo(body)
  data.numeroSerie = numeroSerie || etiqueta
  data.etiqueta = etiqueta || null
  data.tipo = data.tipo || 'Laptop'
  await sincronizarModelo(data)
  await sincronizarCategoria(data)

  const existente = await prisma.equipo.findFirst({
    where: {
      OR: [{ numeroSerie: data.numeroSerie }, ...(data.etiqueta ? [{ etiqueta: data.etiqueta }] : [])],
    },
  })
  if (existente) {
    return res.status(409).json({
      error: 'Ya existe un equipo con esa etiqueta o número de serie',
      equipoId: existente.id,
    })
  }

  const equipo = await prisma.equipo.create({ data, include: includeLista })
  res.status(201).json(equipo)
})

/** PATCH /api/equipos/:id */
equiposRouter.patch('/:id', async (req, res) => {
  const id = Number(req.params.id)
  const data: any = datosEquipo(req.body ?? {})

  if (req.body?.numeroSerie !== undefined) {
    const numeroSerie = String(req.body.numeroSerie).trim()
    if (!numeroSerie) return res.status(400).json({ error: 'El número de serie no puede quedar vacío' })
    data.numeroSerie = numeroSerie
  }
  if (req.body?.etiqueta !== undefined) {
    data.etiqueta = String(req.body.etiqueta).trim() || null
  }

  await sincronizarModelo(data)
  await sincronizarCategoria(data)

  try {
    const equipo = await prisma.equipo.update({ where: { id }, data, include: includeLista })
    res.json(equipo)
  } catch (e: any) {
    if (e?.code === 'P2002') {
      return res.status(409).json({ error: 'Esa etiqueta o número de serie ya está registrado' })
    }
    if (e?.code === 'P2025') return res.status(404).json({ error: 'Equipo no encontrado' })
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
