import { Router } from 'express'
import { prisma } from '../prisma.js'
import { ESTADOS } from '../lib/estados.js'
import { num, parseDate, serializeTicket } from '../lib/helpers.js'

export const ticketsRouter = Router()

const ticketInclude = {
  equipo: true,
  cliente: true,
  repuestos: { orderBy: { id: 'asc' } },
  eventos: { orderBy: { createdAt: 'asc' } },
  traslados: { orderBy: { fechaSalida: 'desc' }, include: { tercero: true } },
} as const

async function nextNumero(): Promise<string> {
  const year = new Date().getFullYear()
  const prefix = `T-${year}-`
  const last = await prisma.ticket.findFirst({
    where: { numero: { startsWith: prefix } },
    orderBy: { numero: 'desc' },
    select: { numero: true },
  })
  const seq = last ? Number(last.numero.slice(prefix.length)) + 1 : 1
  return `${prefix}${String(seq).padStart(4, '0')}`
}

function validEstado(value: unknown): value is (typeof ESTADOS)[number] {
  return typeof value === 'string' && (ESTADOS as readonly string[]).includes(value)
}

/** GET /api/tickets?q=&estado=ABIERTO&page=1&take=25 */
ticketsRouter.get('/', async (req, res) => {
  const q = String(req.query.q ?? '').trim()
  const estadoParam = String(req.query.estado ?? '').trim()
  const equipoId = req.query.equipoId ? Number(req.query.equipoId) : null
  const page = Math.max(1, Number(req.query.page ?? 1))
  const take = Math.min(100, Math.max(5, Number(req.query.take ?? 25)))

  const where: any = {}
  if (equipoId) where.equipoId = equipoId

  if (estadoParam === 'ABIERTO') {
    where.estado = { not: 'ENTREGADO' }
  } else if (estadoParam) {
    where.estado = { in: estadoParam.split(',').filter(validEstado) }
  }

  if (q) {
    where.OR = [
      { numero: { contains: q } },
      { problemaReportado: { contains: q } },
      { diagnostico: { contains: q } },
      { solucion: { contains: q } },
      { tecnico: { contains: q } },
      { equipo: { numeroSerie: { contains: q } } },
      { equipo: { marca: { contains: q } } },
      { equipo: { modelo: { contains: q } } },
      { cliente: { is: { nombre: { contains: q } } } },
      { cliente: { is: { telefono: { contains: q } } } },
    ]
  }

  const [total, items] = await Promise.all([
    prisma.ticket.count({ where }),
    prisma.ticket.findMany({
      where,
      orderBy: [{ fechaIngreso: 'desc' }],
      skip: (page - 1) * take,
      take,
      include: {
        equipo: true,
        cliente: true,
        repuestos: true,
      },
    }),
  ])

  res.json({
    total,
    page,
    pages: Math.max(1, Math.ceil(total / take)),
    items: items.map(serializeTicket),
  })
})

/** GET /api/tickets/:id */
ticketsRouter.get('/:id', async (req, res) => {
  const id = Number(req.params.id)
  const ticket = await prisma.ticket.findUnique({ where: { id }, include: ticketInclude })
  if (!ticket) return res.status(404).json({ error: 'Ticket no encontrado' })
  res.json(serializeTicket(ticket))
})

/** POST /api/tickets — recibe un equipo (existente o nuevo) y abre el ticket. */
ticketsRouter.post('/', async (req, res) => {
  const b = req.body ?? {}
  const numeroSerie = String(b.numeroSerie ?? '').trim()
  const problemaReportado = String(b.problemaReportado ?? '').trim()

  if (!numeroSerie) return res.status(400).json({ error: 'El número de serie es obligatorio' })
  if (!problemaReportado) {
    return res.status(400).json({ error: 'El problema reportado por el usuario es obligatorio' })
  }

  let equipo = await prisma.equipo.findUnique({ where: { numeroSerie } })

  // Cliente: uno existente por id, o se crea con el nombre escrito.
  let clienteId: number | null = b.clienteId ? Number(b.clienteId) : (equipo?.clienteId ?? null)
  const clienteNombre = String(b.clienteNombre ?? '').trim()
  if (!clienteId && clienteNombre) {
    const cliente = await prisma.cliente.create({
      data: {
        nombre: clienteNombre,
        telefono: b.clienteTelefono ? String(b.clienteTelefono).trim() : null,
        email: b.clienteEmail ? String(b.clienteEmail).trim() : null,
      },
    })
    clienteId = cliente.id
  }

  if (!equipo) {
    const marca = String(b.marca ?? '').trim()
    const modelo = String(b.modelo ?? '').trim()
    if (!marca || !modelo) {
      return res.status(400).json({ error: 'Marca y modelo son obligatorios para un equipo nuevo' })
    }
    equipo = await prisma.equipo.create({
      data: {
        numeroSerie,
        marca,
        modelo,
        tipo: b.tipo ? String(b.tipo) : 'Laptop',
        clienteId,
      },
    })
  } else if (!equipo.clienteId && clienteId) {
    equipo = await prisma.equipo.update({ where: { id: equipo.id }, data: { clienteId } })
  }

  const ticket = await prisma.ticket.create({
    data: {
      numero: await nextNumero(),
      equipoId: equipo.id,
      clienteId,
      estado: 'RECIBIDO',
      prioridad: b.prioridad ? String(b.prioridad) : 'NORMAL',
      problemaReportado,
      tipoFalla: b.tipoFalla ? String(b.tipoFalla) : null,
      tecnico: b.tecnico ? String(b.tecnico) : null,
      fechaPromesa: parseDate(b.fechaPromesa),
      costoDiagnostico: num(b.costoDiagnostico),
      accesorios: JSON.stringify(Array.isArray(b.accesorios) ? b.accesorios : []),
      checklist: JSON.stringify(Array.isArray(b.checklist) ? b.checklist : []),
      eventos: {
        create: {
          tipo: 'ESTADO',
          estado: 'RECIBIDO',
          nota: 'Equipo recibido en el taller',
          usuario: b.usuario ? String(b.usuario) : 'sistema',
        },
      },
    },
    include: ticketInclude,
  })

  res.status(201).json(serializeTicket(ticket))
})

/** PATCH /api/tickets/:id — edita diagnóstico, solución, costos, fechas, etc. */
ticketsRouter.patch('/:id', async (req, res) => {
  const id = Number(req.params.id)
  const actual = await prisma.ticket.findUnique({ where: { id } })
  if (!actual) return res.status(404).json({ error: 'Ticket no encontrado' })

  const b = req.body ?? {}
  const data: any = {}

  for (const field of [
    'problemaReportado',
    'diagnostico',
    'tipoFalla',
    'solucion',
    'tecnico',
    'prioridad',
  ]) {
    if (b[field] !== undefined) data[field] = b[field] === '' ? null : String(b[field])
  }

  if (b.garantiaDias !== undefined) data.garantiaDias = Math.max(0, Math.trunc(num(b.garantiaDias)))
  if (b.costoManoObra !== undefined) data.costoManoObra = Math.max(0, num(b.costoManoObra))
  if (b.costoDiagnostico !== undefined) data.costoDiagnostico = Math.max(0, num(b.costoDiagnostico))

  if (b.accesorios !== undefined) {
    data.accesorios = JSON.stringify(Array.isArray(b.accesorios) ? b.accesorios : [])
  }
  if (b.checklist !== undefined) {
    data.checklist = JSON.stringify(Array.isArray(b.checklist) ? b.checklist : [])
  }

  for (const field of ['fechaPromesa', 'fechaEntrega']) {
    if (b[field] !== undefined) data[field] = parseDate(b[field])
  }

  let eventoEstado: { estado: string; nota: string } | null = null
  if (b.estado !== undefined && b.estado !== actual.estado) {
    if (!validEstado(b.estado)) return res.status(400).json({ error: 'Estado inválido' })
    data.estado = b.estado
    if (b.estado === 'ENTREGADO' && !b.fechaEntrega) data.fechaEntrega = new Date()
    eventoEstado = {
      estado: b.estado,
      nota: b.notaEstado ? String(b.notaEstado) : undefined,
    } as any
  }

  const ticket = await prisma.ticket.update({
    where: { id },
    data: {
      ...data,
      ...(eventoEstado
        ? {
            eventos: {
              create: {
                tipo: 'ESTADO',
                estado: eventoEstado.estado,
                nota: eventoEstado.nota ?? null,
                usuario: b.usuario ? String(b.usuario) : 'sistema',
              },
            },
          }
        : {}),
    },
    include: ticketInclude,
  })

  res.json(serializeTicket(ticket))
})

/** POST /api/tickets/:id/estado — cambia de estado dejando rastro en el timeline. */
ticketsRouter.post('/:id/estado', async (req, res) => {
  const id = Number(req.params.id)
  const estado = req.body?.estado
  if (!validEstado(estado)) return res.status(400).json({ error: 'Estado inválido' })

  const actual = await prisma.ticket.findUnique({ where: { id } })
  if (!actual) return res.status(404).json({ error: 'Ticket no encontrado' })

  const ticket = await prisma.ticket.update({
    where: { id },
    data: {
      estado,
      ...(estado === 'ENTREGADO' && !actual.fechaEntrega ? { fechaEntrega: new Date() } : {}),
      eventos: {
        create: {
          tipo: 'ESTADO',
          estado,
          nota: req.body?.nota ? String(req.body.nota) : null,
          usuario: req.body?.usuario ? String(req.body.usuario) : 'sistema',
        },
      },
    },
    include: ticketInclude,
  })

  res.json(serializeTicket(ticket))
})

/** POST /api/tickets/:id/eventos — nota suelta en el timeline. */
ticketsRouter.post('/:id/eventos', async (req, res) => {
  const id = Number(req.params.id)
  const nota = String(req.body?.nota ?? '').trim()
  if (!nota) return res.status(400).json({ error: 'La nota está vacía' })

  const ticket = await prisma.ticket.findUnique({ where: { id } })
  if (!ticket) return res.status(404).json({ error: 'Ticket no encontrado' })

  await prisma.ticketEvento.create({
    data: {
      ticketId: id,
      tipo: req.body?.tipo ? String(req.body.tipo) : 'NOTA',
      nota,
      usuario: req.body?.usuario ? String(req.body.usuario) : 'sistema',
    },
  })

  const actualizado = await prisma.ticket.findUnique({ where: { id }, include: ticketInclude })
  res.status(201).json(serializeTicket(actualizado))
})

/** POST /api/tickets/:id/repuestos */
ticketsRouter.post('/:id/repuestos', async (req, res) => {
  const ticketId = Number(req.params.id)
  const descripcion = String(req.body?.descripcion ?? '').trim()
  if (!descripcion) return res.status(400).json({ error: 'Describe el repuesto' })

  await prisma.repuestoUsado.create({
    data: {
      ticketId,
      descripcion,
      cantidad: Math.max(1, Math.trunc(num(req.body?.cantidad) || 1)),
      costoUnitario: Math.max(0, num(req.body?.costoUnitario)),
    },
  })

  const ticket = await prisma.ticket.findUnique({ where: { id: ticketId }, include: ticketInclude })
  res.status(201).json(serializeTicket(ticket))
})

/** DELETE /api/tickets/:id/repuestos/:repuestoId */
ticketsRouter.delete('/:id/repuestos/:repuestoId', async (req, res) => {
  const ticketId = Number(req.params.id)
  const repuestoId = Number(req.params.repuestoId)
  await prisma.repuestoUsado.deleteMany({ where: { id: repuestoId, ticketId } })
  const ticket = await prisma.ticket.findUnique({ where: { id: ticketId }, include: ticketInclude })
  res.json(serializeTicket(ticket))
})

/**
 * POST /api/tickets/:id/traslados — registra la salida del equipo a un taller externo.
 * Guarda cómo se envió y deja el ticket en estado EN_TERCERO.
 */
ticketsRouter.post('/:id/traslados', async (req, res) => {
  const ticketId = Number(req.params.id)
  const ticket = await prisma.ticket.findUnique({ where: { id: ticketId } })
  if (!ticket) return res.status(404).json({ error: 'Ticket no encontrado' })

  const b = req.body ?? {}
  const nombreEscrito = String(b.nombreTercero ?? '').trim()
  let terceroId = b.terceroId ? Number(b.terceroId) : null
  let tercero = terceroId ? await prisma.tercero.findUnique({ where: { id: terceroId } }) : null

  if (!tercero && nombreEscrito) {
    tercero = await prisma.tercero.findFirst({ where: { nombre: nombreEscrito } })
    if (!tercero) {
      tercero = await prisma.tercero.create({
        data: {
          nombre: nombreEscrito,
          contacto: b.contacto ? String(b.contacto) : null,
          telefono: b.telefono ? String(b.telefono) : null,
        },
      })
    }
    terceroId = tercero.id
  }
  if (!tercero) {
    return res.status(400).json({ error: 'Indica el taller o laboratorio externo' })
  }

  const fechaSalida = parseDate(b.fechaSalida) ?? new Date()
  const motivo = b.motivo ? String(b.motivo) : 'Reparación externa'
  const medioEnvio = b.medioEnvio ? String(b.medioEnvio) : 'En persona'
  const guia = b.guia ? String(b.guia).trim() : null

  await prisma.traslado.create({
    data: {
      ticketId,
      terceroId,
      nombreTercero: tercero.nombre,
      contacto: b.contacto ? String(b.contacto) : tercero.contacto,
      telefono: b.telefono ? String(b.telefono) : tercero.telefono,
      motivo,
      medioEnvio,
      guia,
      responsableEnvio: b.responsableEnvio ? String(b.responsableEnvio) : null,
      receptor: b.receptor ? String(b.receptor) : null,
      costoEnvio: Math.max(0, num(b.costoEnvio)),
      fechaSalida,
      fechaEstimadaRetorno: parseDate(b.fechaEstimadaRetorno),
      checklistSalida: JSON.stringify(Array.isArray(b.checklistSalida) ? b.checklistSalida : []),
      notas: b.notas ? String(b.notas) : null,
    },
  })

  const detalle = [
    `Enviado a ${tercero.nombre} (${motivo})`,
    `medio: ${medioEnvio}`,
    guia ? `guía: ${guia}` : null,
    b.responsableEnvio ? `lo llevó: ${b.responsableEnvio}` : null,
    b.receptor ? `recibió: ${b.receptor}` : null,
  ]
    .filter(Boolean)
    .join(' · ')

  const actualizado = await prisma.ticket.update({
    where: { id: ticketId },
    data: {
      estado: 'EN_TERCERO',
      eventos: {
        create: {
          tipo: 'TRASLADO',
          estado: 'EN_TERCERO',
          nota: detalle,
          usuario: b.usuario ? String(b.usuario) : 'sistema',
        },
      },
    },
    include: ticketInclude,
  })

  res.status(201).json(serializeTicket(actualizado))
})

/**
 * PATCH /api/tickets/:id/traslados/:trasladoId/retorno — registra cómo y cuándo regresó.
 * Deja el ticket en EN_REPARACION para continuar el trabajo.
 */
ticketsRouter.patch('/:id/traslados/:trasladoId/retorno', async (req, res) => {
  const ticketId = Number(req.params.id)
  const trasladoId = Number(req.params.trasladoId)
  const traslado = await prisma.traslado.findFirst({ where: { id: trasladoId, ticketId } })
  if (!traslado) return res.status(404).json({ error: 'Traslado no encontrado' })

  const b = req.body ?? {}
  const fechaRetorno = parseDate(b.fechaRetorno) ?? new Date()

  await prisma.traslado.update({
    where: { id: trasladoId },
    data: {
      fechaRetorno,
      recibidoPor: b.recibidoPor ? String(b.recibidoPor) : null,
      notasRetorno: b.notasRetorno ? String(b.notasRetorno) : null,
      checklistRetorno: JSON.stringify(Array.isArray(b.checklistRetorno) ? b.checklistRetorno : []),
      ...(b.costoEnvio !== undefined ? { costoEnvio: Math.max(0, num(b.costoEnvio)) } : {}),
    },
  })

  const nota = [
    `Regresó de ${traslado.nombreTercero}`,
    b.recibidoPor ? `recibido por: ${b.recibidoPor}` : null,
    b.notasRetorno ? String(b.notasRetorno) : null,
  ]
    .filter(Boolean)
    .join(' · ')

  const actualizado = await prisma.ticket.update({
    where: { id: ticketId },
    data: {
      estado: 'EN_REPARACION',
      eventos: {
        create: {
          tipo: 'TRASLADO',
          estado: 'EN_REPARACION',
          nota,
          usuario: b.usuario ? String(b.usuario) : 'sistema',
        },
      },
    },
    include: ticketInclude,
  })

  res.json(serializeTicket(actualizado))
})

