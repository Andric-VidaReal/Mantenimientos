import { Router } from 'express'
import { prisma } from '../prisma.js'
import { parseDate } from '../lib/helpers.js'

export type ConfigCrud = {
  /** Campos de texto. El valor vacío se guarda como NULL. */
  texto?: string[]
  /** Campos de texto obligatorios: nunca se guardan como NULL. */
  textoRequerido?: string[]
  /** Campos numéricos (enteros o decimales). */
  numero?: number[] | string[]
  /** Campos booleanos. */
  booleano?: string[]
  /** Campos de fecha (se convierten a Date). */
  fecha?: string[]
  /** Relaciones que se devuelven en el listado. */
  include?: Record<string, unknown>
  /** Relaciones que se devuelven en el detalle. */
  includeDetalle?: Record<string, unknown>
  /** Campo por el que se ordena (por defecto `nombre`). */
  orden?: string
  /** Conteos que se muestran en el listado. */
  conteos?: Record<string, string | { modelo: string; campo: string }>
  /** Nombre visible de un registro para los mensajes de error. */
  etiqueta?: string
}

function datos(config: ConfigCrud, body: any) {
  const data: Record<string, unknown> = {}

  for (const campo of config.texto ?? []) {
    if (body[campo] !== undefined) {
      const valor = body[campo]
      data[campo] = valor === '' || valor === null ? null : String(valor).trim() || null
    }
  }

  for (const campo of config.textoRequerido ?? []) {
    if (body[campo] !== undefined) {
      data[campo] = String(body[campo] ?? '').trim()
    }
  }

  for (const campo of config.numero ?? []) {
    if (body[campo] !== undefined) {
      if (body[campo] === '' || body[campo] === null) data[campo] = null
      else {
        const n = Number(body[campo])
        data[campo] = Number.isFinite(n) ? n : null
      }
    }
  }

  for (const campo of config.booleano ?? []) {
    if (body[campo] !== undefined) data[campo] = Boolean(body[campo])
  }

  for (const campo of config.fecha ?? []) {
    if (body[campo] !== undefined) {
      data[campo] = parseDate(body[campo])
    }
  }

  return data
}

/**
 * Crea un router CRUD completo para un catálogo sencillo.
 * Todos los catálogos comparten la misma forma: nombre único + campos propios.
 */
export function crearRouter(modelo: string, config: ConfigCrud = {}) {
  const router = Router()
  const db = () => (prisma as any)[modelo]
  const orden = config.orden ?? 'nombre'
  const nombreVisible = config.etiqueta ?? 'registro'

  router.get('/', async (req, res) => {
    const q = String(req.query.q ?? '').trim()
    const where = q
      ? {
          OR: [
            { nombre: { contains: q } },
            ...(config.texto ?? []).map((campo) => ({ [campo]: { contains: q } })),
          ],
        }
      : undefined

    const filas = await db().findMany({
      where,
      orderBy: { [orden]: 'asc' },
      include: config.include,
    })

    if (!config.conteos) return res.json(filas)

    // Los conteos se resuelven aparte para no repetir consultas por fila.
    const conConteo = await Promise.all(
      filas.map(async (fila: any) => {
        const conteos: Record<string, number> = {}
        for (const [clave, definicion] of Object.entries(config.conteos!)) {
          const modeloRelacionado =
            typeof definicion === 'string' ? definicion : definicion.modelo
          const campo = typeof definicion === 'string' ? `${modelo}Id` : definicion.campo
          conteos[clave] = await (prisma as any)[modeloRelacionado].count({
            where: { [campo]: fila.id },
          })
        }
        return { ...fila, conteos }
      }),
    )
    res.json(conConteo)
  })

  router.get('/:id', async (req, res) => {
    const fila = await db().findUnique({
      where: { id: Number(req.params.id) },
      include: config.includeDetalle ?? config.include,
    })
    if (!fila) return res.status(404).json({ error: `No se encontró el ${nombreVisible}` })
    res.json(fila)
  })

  router.post('/', async (req, res) => {
    const nombre = String(req.body?.nombre ?? '').trim()
    if (!nombre) return res.status(400).json({ error: 'El nombre es obligatorio' })

    try {
      const fila = await db().create({
        data: { ...datos(config, req.body ?? {}), nombre },
        include: config.include,
      })
      res.status(201).json(fila)
    } catch (e: any) {
      if (e?.code === 'P2002') {
        return res.status(409).json({ error: 'Ya existe un registro con ese nombre' })
      }
      throw e
    }
  })

  router.patch('/:id', async (req, res) => {
    const data = datos(config, req.body ?? {})
    if (req.body?.nombre !== undefined) {
      const nombre = String(req.body.nombre).trim()
      if (!nombre) return res.status(400).json({ error: 'El nombre no puede quedar vacío' })
      data.nombre = nombre
    }

    try {
      const fila = await db().update({
        where: { id: Number(req.params.id) },
        data,
        include: config.include,
      })
      res.json(fila)
    } catch (e: any) {
      if (e?.code === 'P2002') {
        return res.status(409).json({ error: 'Ya existe un registro con ese nombre' })
      }
      if (e?.code === 'P2025') {
        return res.status(404).json({ error: `No se encontró el ${nombreVisible}` })
      }
      throw e
    }
  })

  router.delete('/:id', async (req, res) => {
    try {
      await db().delete({ where: { id: Number(req.params.id) } })
      res.json({ ok: true })
    } catch (e: any) {
      if (e?.code === 'P2025') {
        return res.status(404).json({ error: `No se encontró el ${nombreVisible}` })
      }
      if (e?.code === 'P2003') {
        return res.status(409).json({
          error: 'No se puede eliminar: hay otros registros que lo usan. Reasígnalos primero.',
        })
      }
      throw e
    }
  })

  return router
}
