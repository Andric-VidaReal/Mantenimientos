import { Router } from 'express'
import { prisma } from '../prisma.js'
import { serializeMantenimiento } from '../lib/helpers.js'

export const dashboardRouter = Router()

function claveMes(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

/** GET /api/dashboard — resumen del inventario y del taller. */
dashboardRouter.get('/', async (_req, res) => {
  const [
    equipos,
    mantenimientos,
    licencias,
    accesorios,
    consumibles,
    componentes,
    usuarios,
    estados,
  ] = await Promise.all([
    prisma.equipo.count(),
    prisma.mantenimiento.findMany({ include: { equipo: true }, orderBy: { fecha: 'desc' } }),
    prisma.licencia.count(),
    prisma.accesorio.count(),
    prisma.consumible.count(),
    prisma.componente.count(),
    prisma.usuario.count(),
    prisma.estadoEtiqueta.findMany({
      orderBy: { nombre: 'asc' },
      include: { _count: { select: { equipos: true } } },
    }),
  ])

  const ahora = new Date()
  const lista = mantenimientos.map(serializeMantenimiento)
  const fuera = (m: any) =>
    m.resultado === 'EN_PROCESO' && Boolean(m.enviadoA && m.fechaEnvio && !m.fechaRetorno)

  res.json({
    totales: {
      equipos,
      mantenimientos: lista.length,
      enProceso: lista.filter((m) => m.resultado === 'EN_PROCESO').length,
      enExterno: lista.filter(fuera).length,
      sinSolucion: lista.filter((m) => m.resultado === 'SIN_SOLUCION').length,
      costoMes: lista
        .filter((m) => claveMes(new Date(m.fecha)) === claveMes(ahora))
        .reduce((sum, m) => sum + m.total, 0),
      costoTotal: lista.reduce((sum, m) => sum + m.total, 0),
      licencias,
      accesorios,
      consumibles,
      componentes,
      usuarios,
    },
    estados: estados.map((e) => ({
      id: e.id,
      nombre: e.nombre,
      color: e.color,
      tipo: e.tipo,
      cantidad: e._count.equipos,
    })),
    recientes: lista.slice(0, 8),
  })
})
