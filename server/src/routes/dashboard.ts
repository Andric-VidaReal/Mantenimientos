import { Router } from 'express'
import { prisma } from '../prisma.js'
import { ESTADOS } from '../lib/estados.js'
import { serializeTicket } from '../lib/helpers.js'

export const dashboardRouter = Router()

const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
const MS_DIA = 1000 * 60 * 60 * 24

function diasEntre(a: Date, b: Date) {
  return Math.max(0, Math.round((b.getTime() - a.getTime()) / MS_DIA))
}

function claveMes(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

dashboardRouter.get('/', async (_req, res) => {
  const tickets = await prisma.ticket.findMany({
    include: {
      equipo: true,
      cliente: true,
      repuestos: true,
      eventos: { orderBy: { createdAt: 'asc' }, select: { estado: true, createdAt: true } },
    },
    orderBy: { fechaIngreso: 'desc' },
  })

  const serializados = tickets.map(serializeTicket)
  const abiertos = serializados.filter((t: any) => t.estado !== 'ENTREGADO')

  const porEstado = ESTADOS.map((estado) => ({
    estado,
    cantidad: serializados.filter((t: any) => t.estado === estado).length,
  }))

  const ahora = new Date()

  // Ingresos cobrados este mes (tickets entregados).
  const ingresosMes = serializados
    .filter(
      (t: any) =>
        t.estado === 'ENTREGADO' &&
        t.fechaEntrega &&
        claveMes(new Date(t.fechaEntrega)) === claveMes(ahora),
    )
    .reduce((sum: number, t: any) => sum + t.total, 0)

  // Promedio de días de reparación (ingreso -> entrega) de los últimos 90 días.
  const entregadosRecientes = serializados.filter(
    (t: any) =>
      t.estado === 'ENTREGADO' &&
      t.fechaEntrega &&
      diasEntre(new Date(t.fechaEntrega), ahora) <= 90,
  )
  const promedioDias =
    entregadosRecientes.length > 0
      ? entregadosRecientes.reduce(
          (sum: number, t: any) => sum + diasEntre(new Date(t.fechaIngreso), new Date(t.fechaEntrega)),
          0,
        ) / entregadosRecientes.length
      : 0

  // Equipos listos que llevan más de 7 días esperando que los recojan.
  const sinRetirar = serializados
    .filter((t: any) => t.estado === 'LISTO')
    .map((t: any) => {
      const listo = [...(t.eventos ?? [])].reverse().find((e: any) => e.estado === 'LISTO')
      const desde = listo ? new Date(listo.createdAt) : new Date(t.updatedAt)
      return { ...t, diasListo: diasEntre(desde, ahora) }
    })
    .filter((t: any) => t.diasListo >= 7)
    .sort((a: any, b: any) => b.diasListo - a.diasListo)

  // Equipos reincidentes (más de un ingreso).
  const conteoPorEquipo = new Map<number, number>()
  for (const t of serializados) {
    conteoPorEquipo.set(t.equipoId, (conteoPorEquipo.get(t.equipoId) ?? 0) + 1)
  }
  const reincidentes = [...conteoPorEquipo.entries()]
    .filter(([, cantidad]) => cantidad > 1)
    .map(([equipoId, cantidad]) => {
      const ticket = serializados.find((t: any) => t.equipoId === equipoId)!
      return {
        equipoId,
        numeroSerie: ticket.equipo.numeroSerie,
        marca: ticket.equipo.marca,
        modelo: ticket.equipo.modelo,
        cliente: ticket.cliente?.nombre ?? null,
        ingresos: cantidad,
        ultimoTicket: ticket.numero,
        ultimoEstado: ticket.estado,
      }
    })
    .sort((a, b) => b.ingresos - a.ingresos)
    .slice(0, 5)

  // Ingresos por mes, últimos 6 meses.
  const ingresosPorMes: { mes: string; total: number; tickets: number }[] = []
  for (let i = 5; i >= 0; i--) {
    const ref = new Date(ahora.getFullYear(), ahora.getMonth() - i, 1)
    const clave = claveMes(ref)
    const delMes = serializados.filter(
      (t: any) => t.estado === 'ENTREGADO' && t.fechaEntrega && claveMes(new Date(t.fechaEntrega)) === clave,
    )
    ingresosPorMes.push({
      mes: MESES[ref.getMonth()],
      total: delMes.reduce((sum: number, t: any) => sum + t.total, 0),
      tickets: delMes.length,
    })
  }

  const recientes = serializados.slice(0, 8)

  res.json({
    totales: {
      tickets: serializados.length,
      abiertos: abiertos.length,
      listos: serializados.filter((t: any) => t.estado === 'LISTO').length,
      esperandoRepuesto: serializados.filter((t: any) => t.estado === 'ESPERANDO_REPUESTO').length,
      enTercero: serializados.filter((t: any) => t.estado === 'EN_TERCERO').length,
      sinRetirar: sinRetirar.length,
      ingresosMes,
      promedioDias: Math.round(promedioDias * 10) / 10,
      valorEnTaller: abiertos.reduce((sum: number, t: any) => sum + t.total, 0),
    },
    porEstado,
    ingresosPorMes,
    reincidentes,
    sinRetirar: sinRetirar.slice(0, 5),
    recientes,
  })
})
