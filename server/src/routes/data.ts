import { Router } from 'express'
import { prisma } from '../prisma.js'
import { jsonParse, parseDate, serializeTicket } from '../lib/helpers.js'

export const dataRouter = Router()

function fechaArchivo() {
  return new Date().toISOString().slice(0, 10)
}

function csvEscape(value: unknown) {
  const text = value === null || value === undefined ? '' : String(value)
  return `"${text.replace(/"/g, '""').replace(/\r?\n/g, ' ')}"`
}

/** GET /api/export — copia completa en JSON (sirve de respaldo). */
dataRouter.get('/export', async (_req, res) => {
  const [clientes, equipos, tickets, terceros] = await Promise.all([
    prisma.cliente.findMany({ orderBy: { id: 'asc' } }),
    prisma.equipo.findMany({ orderBy: { id: 'asc' } }),
    prisma.ticket.findMany({
      orderBy: { id: 'asc' },
      include: {
        equipo: true,
        cliente: true,
        repuestos: true,
        eventos: true,
        traslados: { orderBy: { fechaSalida: 'asc' }, include: { tercero: true } },
      },
    }),
    prisma.tercero.findMany({ orderBy: { id: 'asc' } }),
  ])

  res.setHeader('Content-Disposition', `attachment; filename="mantenimientos-${fechaArchivo()}.json"`)
  res.json({
    version: 1,
    exportado: new Date().toISOString(),
    clientes,
    equipos,
    tickets: tickets.map(serializeTicket),
    terceros,
  })
})

/** GET /api/export/tickets.csv — para abrir en Excel. */
dataRouter.get('/export/tickets.csv', async (_req, res) => {
  const tickets = await prisma.ticket.findMany({
    orderBy: { id: 'asc' },
    include: { equipo: true, cliente: true, repuestos: true },
  })

  const columnas = [
    'numero',
    'fechaIngreso',
    'fechaEntrega',
    'estado',
    'prioridad',
    'numeroSerie',
    'marca',
    'modelo',
    'tipo',
    'cliente',
    'telefono',
    'problemaReportado',
    'diagnostico',
    'tipoFalla',
    'solucion',
    'tecnico',
    'manoObra',
    'diagnosticoCosto',
    'repuestos',
    'total',
    'garantiaDias',
  ]

  const filas = tickets.map((t) => {
    const s = serializeTicket(t)
    return [
      s.numero,
      s.fechaIngreso?.toISOString().slice(0, 10),
      s.fechaEntrega?.toISOString().slice(0, 10),
      s.estado,
      s.prioridad,
      s.equipo.numeroSerie,
      s.equipo.marca,
      s.equipo.modelo,
      s.equipo.tipo,
      s.cliente?.nombre,
      s.cliente?.telefono,
      s.problemaReportado,
      s.diagnostico,
      s.tipoFalla,
      s.solucion,
      s.tecnico,
      s.costoManoObra,
      s.costoDiagnostico,
      s.totalRepuestos,
      s.total,
      s.garantiaDias,
    ]
      .map(csvEscape)
      .join(',')
  })

  const csv = '\uFEFF' + [columnas.join(','), ...filas].join('\r\n')
  res.setHeader('Content-Type', 'text/csv; charset=utf-8')
  res.setHeader('Content-Disposition', `attachment; filename="tickets-${fechaArchivo()}.csv"`)
  res.send(csv)
})

/**
 * POST /api/import — recibe el mismo JSON que exporta /api/export.
 * No duplica: empareja clientes por nombre, equipos por número de serie y tickets por número.
 */
dataRouter.post('/import', async (req, res) => {
  const body = req.body
  if (!body || !Array.isArray(body.equipos)) {
    return res.status(400).json({ error: 'Formato inválido: se esperaba el JSON exportado por el sistema' })
  }

  const resumen = { clientes: 0, equipos: 0, tickets: 0, omitidos: 0 }
  const clientePorNombre = new Map<string, number>()

  for (const c of body.clientes ?? []) {
    const nombre = String(c.nombre ?? '').trim()
    if (!nombre) continue
    const existente = await prisma.cliente.findFirst({ where: { nombre } })
    if (existente) {
      clientePorNombre.set(nombre, existente.id)
      continue
    }
    const creado = await prisma.cliente.create({
      data: { nombre, telefono: c.telefono ?? null, email: c.email ?? null, notas: c.notas ?? null },
    })
    clientePorNombre.set(nombre, creado.id)
    resumen.clientes++
  }

  for (const e of body.equipos) {
    const numeroSerie = String(e.numeroSerie ?? '').trim()
    if (!numeroSerie) continue
    const existente = await prisma.equipo.findUnique({ where: { numeroSerie } })
    if (existente) continue

    const clienteId = e.cliente?.nombre
      ? clientePorNombre.get(String(e.cliente.nombre)) ?? null
      : e.clienteId ?? null

    await prisma.equipo.create({
      data: {
        numeroSerie,
        marca: e.marca || 'Sin marca',
        modelo: e.modelo || 'Sin modelo',
        tipo: e.tipo || 'Laptop',
        notas: e.notas ?? null,
        clienteId,
      },
    })
    resumen.equipos++
  }

  for (const t of body.tickets ?? []) {
    const numero = String(t.numero ?? '').trim()
    if (!numero) continue
    const yaExiste = await prisma.ticket.findUnique({ where: { numero } })
    if (yaExiste) {
      resumen.omitidos++
      continue
    }

    const numeroSerie = String(t.equipo?.numeroSerie ?? t.numeroSerie ?? '').trim()
    const equipo = numeroSerie
      ? await prisma.equipo.findUnique({ where: { numeroSerie } })
      : null
    if (!equipo) {
      resumen.omitidos++
      continue
    }

    const clienteId = t.cliente?.nombre
      ? clientePorNombre.get(String(t.cliente.nombre)) ?? equipo.clienteId
      : t.clienteId ?? equipo.clienteId

    const nuevoTicket = await prisma.ticket.create({
      data: {
        numero,
        equipoId: equipo.id,
        clienteId,
        estado: t.estado || 'RECIBIDO',
        prioridad: t.prioridad || 'NORMAL',
        problemaReportado: t.problemaReportado || 'Sin descripción',
        diagnostico: t.diagnostico ?? null,
        tipoFalla: t.tipoFalla ?? null,
        solucion: t.solucion ?? null,
        tecnico: t.tecnico ?? null,
        accesorios: JSON.stringify(t.accesorios ?? []),
        checklist: JSON.stringify(t.checklist ?? []),
        costoManoObra: Number(t.costoManoObra ?? 0),
        costoDiagnostico: Number(t.costoDiagnostico ?? 0),
        garantiaDias: Number(t.garantiaDias ?? 0),
        fechaIngreso: parseDate(t.fechaIngreso) ?? new Date(),
        fechaPromesa: parseDate(t.fechaPromesa),
        fechaEntrega: parseDate(t.fechaEntrega),
        eventos: {
          create: {
            tipo: 'ESTADO',
            estado: t.estado || 'RECIBIDO',
            nota: 'Ticket importado',
          },
        },
      },
    })

    for (const tr of Array.isArray(t.traslados) ? t.traslados : []) {
      const nombreTercero = String(tr.nombreTercero ?? tr.tercero?.nombre ?? '').trim()
      let terceroId: number | null = null
      if (nombreTercero) {
        let tercero = await prisma.tercero.findFirst({ where: { nombre: nombreTercero } })
        if (!tercero) {
          tercero = await prisma.tercero.create({
            data: {
              nombre: nombreTercero,
              contacto: tr.contacto ?? null,
              telefono: tr.telefono ?? null,
            },
          })
        }
        terceroId = tercero.id
      }
      await prisma.traslado.create({
        data: {
          ticketId: nuevoTicket.id,
          terceroId,
          nombreTercero: nombreTercero || 'Externo',
          contacto: tr.contacto ?? null,
          telefono: tr.telefono ?? null,
          motivo: tr.motivo || 'Reparación externa',
          medioEnvio: tr.medioEnvio || 'En persona',
          guia: tr.guia ?? null,
          responsableEnvio: tr.responsableEnvio ?? null,
          receptor: tr.receptor ?? null,
          costoEnvio: Number(tr.costoEnvio ?? 0),
          fechaSalida: parseDate(tr.fechaSalida) ?? new Date(),
          fechaEstimadaRetorno: parseDate(tr.fechaEstimadaRetorno),
          fechaRetorno: parseDate(tr.fechaRetorno),
          checklistSalida: JSON.stringify(tr.checklistSalida ?? []),
          checklistRetorno: JSON.stringify(tr.checklistRetorno ?? []),
          recibidoPor: tr.recibidoPor ?? null,
          notas: tr.notas ?? null,
          notasRetorno: tr.notasRetorno ?? null,
        },
      })
    }

    resumen.tickets++
  }

  res.json({ ok: true, ...resumen })
})
