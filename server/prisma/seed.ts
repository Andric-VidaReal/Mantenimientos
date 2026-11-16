import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()
const DIA = 1000 * 60 * 60 * 24

function diasAtras(dias: number, hora = 10): Date {
  const base = new Date()
  base.setHours(hora, 0, 0, 0)
  return new Date(base.getTime() - dias * DIA)
}

function sumarDias(fecha: Date, dias: number): Date {
  return new Date(fecha.getTime() + dias * DIA)
}

const PROGRESO: Record<string, string[]> = {
  RECIBIDO: ['RECIBIDO'],
  DIAGNOSTICO: ['RECIBIDO', 'DIAGNOSTICO'],
  ESPERANDO_APROBACION: ['RECIBIDO', 'DIAGNOSTICO', 'ESPERANDO_APROBACION'],
  EN_REPARACION: ['RECIBIDO', 'DIAGNOSTICO', 'EN_REPARACION'],
  ESPERANDO_REPUESTO: ['RECIBIDO', 'DIAGNOSTICO', 'EN_REPARACION', 'ESPERANDO_REPUESTO'],
  EN_TERCERO: ['RECIBIDO', 'DIAGNOSTICO', 'EN_TERCERO'],
  LISTO: ['RECIBIDO', 'DIAGNOSTICO', 'EN_REPARACION', 'LISTO'],
  ENTREGADO: ['RECIBIDO', 'DIAGNOSTICO', 'EN_REPARACION', 'LISTO', 'ENTREGADO'],
  NO_REPARABLE: ['RECIBIDO', 'DIAGNOSTICO', 'NO_REPARABLE'],
}

const NOTA_ESTADO: Record<string, string> = {
  RECIBIDO: 'Equipo recibido en el taller',
  DIAGNOSTICO: 'Se inicia la revisión del equipo',
  ESPERANDO_APROBACION: 'Presupuesto enviado al cliente, esperando respuesta',
  EN_REPARACION: 'Cliente aprobó el presupuesto, se inicia la reparación',
  ESPERANDO_REPUESTO: 'Repuesto solicitado al proveedor',
  EN_TERCERO: 'Equipo enviado a servicio especializado',
  LISTO: 'Reparación terminada, equipo listo para entrega',
  ENTREGADO: 'Equipo entregado al cliente',
  NO_REPARABLE: 'Se informa al cliente que el equipo no es reparable',
}

function checklistBase(extra: Record<string, string> = {}) {
  const items = ['Pantalla', 'Teclado', 'Bisagras', 'Carcasa', 'Puertos / conectores', 'Enciende']
  return items.map((item) => ({
    item,
    antes: extra[item] ?? 'Bueno',
    despues: extra[item] ?? 'Bueno',
  }))
}

const accesorios = ['Cargador', 'Funda', 'Batería extra', 'SIM', 'Tarjeta SD']

const CHECKLIST_ITEMS = ['Pantalla', 'Teclado', 'Bisagras', 'Carcasa', 'Puertos / conectores', 'Enciende']

function checklistEstado(extra: Record<string, string> = {}) {
  return CHECKLIST_ITEMS.map((item) => ({ item, estado: extra[item] ?? 'Bueno' }))
}

async function main() {
  console.log('Limpiando datos anteriores...')
  await prisma.ticketEvento.deleteMany()
  await prisma.repuestoUsado.deleteMany()
  await prisma.ticket.deleteMany()
  await prisma.equipo.deleteMany()
  await prisma.cliente.deleteMany()
  await prisma.tercero.deleteMany()

  const terceroLab = await prisma.tercero.create({
    data: {
      nombre: 'Laboratorio de Electrónica Ríos',
      contacto: 'Ing. Ríos',
      telefono: '8888-1122',
      notas: 'Reparación de placas y microsoldadura',
    },
  })
  await prisma.tercero.create({
    data: {
      nombre: 'Servicio Técnico Central',
      contacto: 'Marta López',
      telefono: '8777-3344',
      notas: 'Repuestos originales Apple',
    },
  })

  const clientesData = [
    { nombre: 'María Fernanda López', telefono: '8888-1010', email: 'maria.lopez@correo.com' },
    { nombre: 'Carlos Mejía', telefono: '8777-2020', email: 'cmejia@correo.com' },
    { nombre: 'Distribuidora El Sol', telefono: '2222-3030', email: 'compras@elsol.com' },
    { nombre: 'Ana Sofía Ramírez', telefono: '8555-4040' },
    { nombre: 'Jorge Castillo', telefono: '8444-5050' },
    { nombre: 'Colegio San José', telefono: '2222-6060', email: 'sistemas@sanjo.edu' },
    { nombre: 'Farmacia La Bendición', telefono: '2333-7070' },
    { nombre: 'Pedro Antonio Vega', telefono: '8999-8080' },
  ]
  const clientes = []
  for (const c of clientesData) {
    clientes.push(await prisma.cliente.create({ data: c }))
  }

  const equiposData = [
    { numeroSerie: 'HP-PAV-8842', marca: 'HP', modelo: 'Pavilion 15', tipo: 'Laptop', clienteId: clientes[0].id },
    { numeroSerie: 'DELL-INS-2231', marca: 'Dell', modelo: 'Inspiron 3501', tipo: 'Laptop', clienteId: clientes[1].id },
    { numeroSerie: 'LNV-T14-0071', marca: 'Lenovo', modelo: 'ThinkPad T14', tipo: 'Laptop', clienteId: clientes[2].id },
    { numeroSerie: 'APL-MBA-9910', marca: 'Apple', modelo: 'MacBook Air M1', tipo: 'Laptop', clienteId: clientes[3].id },
    { numeroSerie: 'ASUS-VB-3320', marca: 'Asus', modelo: 'VivoBook 15', tipo: 'Laptop', clienteId: clientes[4].id },
    { numeroSerie: 'HP-PD-1120', marca: 'HP', modelo: 'ProDesk 400 G7', tipo: 'Desktop', clienteId: clientes[5].id },
    { numeroSerie: 'EPS-L3250-5567', marca: 'Epson', modelo: 'L3250', tipo: 'Impresora', clienteId: clientes[6].id },
    { numeroSerie: 'DELL-LAT-7781', marca: 'Dell', modelo: 'Latitude 5420', tipo: 'Laptop', clienteId: clientes[5].id },
    { numeroSerie: 'LNV-ID3-4412', marca: 'Lenovo', modelo: 'IdeaPad 3', tipo: 'Laptop', clienteId: clientes[7].id },
    { numeroSerie: 'APL-MBP-2214', marca: 'Apple', modelo: 'MacBook Pro 13', tipo: 'Laptop', clienteId: clientes[3].id },
    { numeroSerie: 'ASUS-ROG-8890', marca: 'Asus', modelo: 'ROG Strix G15', tipo: 'Laptop', clienteId: clientes[4].id },
    { numeroSerie: 'HP-LJ-3345', marca: 'HP', modelo: 'LaserJet Pro M404', tipo: 'Impresora', clienteId: clientes[6].id },
  ]
  const equipos = []
  for (const e of equiposData) {
    equipos.push(await prisma.equipo.create({ data: e }))
  }

  type SeedTicket = {
    equipo: number
    diasAtras: number
    diasReparacion?: number
    diasListo?: number
    estado: string
    prioridad?: string
    problema: string
    diagnostico?: string
    tipoFalla?: string
    solucion?: string
    tecnico?: string
    manoObra?: number
    diagnosticoCosto?: number
    garantiaDias?: number
    repuestos?: { descripcion: string; cantidad: number; costoUnitario: number }[]
    accesorios?: string[]
    checklistExtra?: Record<string, string>
  }

  const seedTickets: SeedTicket[] = [
    {
      equipo: 0, diasAtras: 152, diasReparacion: 6, estado: 'ENTREGADO', prioridad: 'NORMAL',
      problema: 'No enciende, se apagó de golpe mientras trabajaba',
      diagnostico: 'Fuente de poder quemada. El cargador original ya estaba dañado.',
      tipoFalla: 'Energía', solucion: 'Se reemplazó el cargador por uno compatible de 65W.',
      tecnico: 'Luis', manoObra: 25, repuestos: [{ descripcion: 'Cargador HP 65W', cantidad: 1, costoUnitario: 35 }],
      garantiaDias: 30, accesorios: ['Funda'], checklistExtra: { Teclado: 'Regular' },
    },
    {
      equipo: 1, diasAtras: 121, diasReparacion: 8, estado: 'ENTREGADO',
      problema: 'La pantalla muestra líneas de colores y a veces se pone negra',
      diagnostico: 'Cable flex de la pantalla deteriorado por el uso de la bisagra.',
      tipoFalla: 'Pantalla', solucion: 'Cambio de flex de video y ajuste de bisagras.',
      tecnico: 'Luis', manoObra: 30, repuestos: [{ descripcion: 'Flex de pantalla Dell 3501', cantidad: 1, costoUnitario: 40 }],
      garantiaDias: 30, accesorios: ['Cargador'],
    },
    {
      equipo: 2, diasAtras: 98, diasReparacion: 5, estado: 'ENTREGADO',
      problema: 'Está muy lento, se congela al abrir Excel',
      diagnostico: 'Disco mecánico con sectores dañados y solo 4 GB de RAM libre.',
      tipoFalla: 'Rendimiento', solucion: 'Migración a SSD de 480 GB y limpieza de software de inicio.',
      tecnico: 'Marta', manoObra: 20, repuestos: [{ descripcion: 'SSD 480GB', cantidad: 1, costoUnitario: 55 }],
      garantiaDias: 90, accesorios: ['Cargador'], checklistExtra: { Carcasa: 'Regular' },
    },
    {
      equipo: 3, diasAtras: 81, diasReparacion: 6, estado: 'ENTREGADO',
      problema: 'No carga, el cargador funciona en otra Mac',
      diagnostico: 'Puertos USB-C con residuos y pelusa; uno de ellos con desgaste.',
      tipoFalla: 'Energía', solucion: 'Limpieza profunda de puertos y prueba de carga con dos cargadores.',
      tecnico: 'Marta', manoObra: 15, garantiaDias: 15, accesorios: ['Funda'],
    },
    {
      equipo: 4, diasAtras: 62, diasReparacion: 5, estado: 'ENTREGADO',
      problema: 'Se calienta mucho y el ventilador hace ruido',
      diagnostico: 'Ventilador obstruido por polvo y pasta térmica seca.',
      tipoFalla: 'Sobrecalentamiento', solucion: 'Limpieza de ventilador, cambio de pasta térmica.',
      tecnico: 'Luis', manoObra: 20, garantiaDias: 30, accesorios: ['Cargador', 'Funda'],
    },
    {
      equipo: 5, diasAtras: 44, diasReparacion: 2, estado: 'ENTREGADO',
      problema: 'La computadora de escritorio no da imagen al monitor',
      diagnostico: 'Memoria RAM mal insertada luego de una limpieza interna.',
      tipoFalla: 'Arranque', solucion: 'Se reinsertó la RAM y se probaron ambos puertos de video.',
      tecnico: 'Luis', manoObra: 10, garantiaDias: 15,
    },
    {
      equipo: 6, diasAtras: 33, diasReparacion: 5, estado: 'ENTREGADO',
      problema: 'Imprime con rayas y manchas de tinta',
      diagnostico: 'Cabezal obstruido y almohadilla de tinta saturada.',
      tipoFalla: 'Impresión', solucion: 'Limpieza de cabezal, purga del sistema y calibración.',
      tecnico: 'Marta', manoObra: 18, garantiaDias: 15,
    },
    {
      equipo: 7, diasAtras: 24, diasReparacion: 4, estado: 'ENTREGADO',
      problema: 'El teclado no responde, algunas teclas escriben doble',
      diagnostico: 'Derrame de líquido sobre el teclado; membrana dañada.',
      tipoFalla: 'Entrada', solucion: 'Sustitución del teclado y limpieza de la placa.',
      tecnico: 'Luis', manoObra: 20, repuestos: [{ descripcion: 'Teclado Dell Latitude 5420', cantidad: 1, costoUnitario: 45 }],
      garantiaDias: 30, accesorios: ['Cargador'], checklistExtra: { Teclado: 'Malo' },
    },
    {
      equipo: 0, diasAtras: 14, diasReparacion: 3, estado: 'ENTREGADO',
      problema: 'Otra vez no enciende, desde que lo movieron de escritorio',
      diagnostico: 'Pin de carga flojo en la placa; soldadura fracturada.',
      tipoFalla: 'Energía', solucion: 'Resoldado del conector de carga y prueba de 24 horas.',
      tecnico: 'Luis', manoObra: 30, repuestos: [{ descripcion: 'Conector DC jack HP', cantidad: 1, costoUnitario: 8 }],
      garantiaDias: 30, accesorios: ['Cargador'], checklistExtra: { 'Puertos / conectores': 'Malo' },
    },
    {
      equipo: 8, diasAtras: 11, estado: 'EN_REPARACION', prioridad: 'ALTA',
      problema: 'Se cayó y la pantalla quedó rota, pero la computadora sí enciende',
      diagnostico: 'Panel LCD quebrado en la esquina inferior derecha. Bisagra izquierda floja.',
      tipoFalla: 'Pantalla', solucion: null as any, tecnico: 'Marta', manoObra: 25,
      repuestos: [{ descripcion: 'Panel LCD 15.6" FHD', cantidad: 1, costoUnitario: 90 }],
      garantiaDias: 30, accesorios: ['Cargador', 'Funda'], checklistExtra: { Pantalla: 'Malo', Bisagras: 'Regular' },
    },
    {
      equipo: 10, diasAtras: 9, estado: 'ESPERANDO_REPUESTO', prioridad: 'ALTA',
      problema: 'No enciende después de un apagón; huele a quemado',
      diagnostico: 'Daño en la etapa de alimentación de la placa madre.',
      tipoFalla: 'Energía', tecnico: 'Luis', manoObra: 35, garantiaDias: 30,
      repuestos: [{ descripcion: 'MOSFET de alimentación', cantidad: 2, costoUnitario: 6 }],
      accesorios: ['Cargador'],
    },
    {
      equipo: 9, diasAtras: 7, estado: 'EN_TERCERO', prioridad: 'ALTA',
      problema: 'La batería se infló y la carcasa inferior se levantó',
      diagnostico: 'Batería hinchada. Se envía a laboratorio para revisión del conector de carga.',
      tipoFalla: 'Batería', tecnico: 'Marta', manoObra: 30, garantiaDias: 30,
      repuestos: [{ descripcion: 'Batería MacBook Pro 13 A2338', cantidad: 1, costoUnitario: 65 }],
      accesorios: ['Cargador'], checklistExtra: { Carcasa: 'Malo' },
    },
    {
      equipo: 11, diasAtras: 16, diasListo: 11, estado: 'LISTO', prioridad: 'NORMAL',
      problema: 'Se atasca el papel constantemente al imprimir',
      diagnostico: 'Rodillo de arrastre gastado y sensor de papel sucio.',
      tipoFalla: 'Impresión', solucion: 'Cambio de rodillo y limpieza de sensores. Probada con 50 páginas.',
      tecnico: 'Marta', manoObra: 20, repuestos: [{ descripcion: 'Kit rodillo de arrastre', cantidad: 1, costoUnitario: 12 }],
      garantiaDias: 15, checklistExtra: { Carcasa: 'Regular' },
    },
    {
      equipo: 1, diasAtras: 6, estado: 'LISTO',
      problema: 'Se apaga solo después de 20 minutos de uso',
      diagnostico: 'Pasta térmica seca y ventilador con polvo; apagado por temperatura.',
      tipoFalla: 'Sobrecalentamiento', solucion: 'Limpieza interna, cambio de pasta térmica y prueba de estrés.',
      tecnico: 'Luis', manoObra: 15, garantiaDias: 30, accesorios: ['Cargador'],
    },
    {
      equipo: 2, diasAtras: 4, estado: 'ESPERANDO_APROBACION', prioridad: 'NORMAL',
      problema: 'La pantalla parpadea cuando muevo la tapa',
      diagnostico: 'Flex de video con falso contacto. Presupuesto: repuesto + mano de obra.',
      tipoFalla: 'Pantalla', tecnico: 'Marta', manoObra: 25, garantiaDias: 30,
      repuestos: [{ descripcion: 'Flex de video ThinkPad T14', cantidad: 1, costoUnitario: 35 }],
      accesorios: ['Cargador'],
    },
    {
      equipo: 0, diasAtras: 2, estado: 'RECIBIDO', prioridad: 'URGENTE',
      problema: 'No carga de nuevo, el cliente dice que es la tercera vez',
      diagnostico: null as any, tecnico: 'Luis', accesorios: ['Cargador'],
      checklistExtra: { 'Puertos / conectores': 'Regular' },
    },
    {
      equipo: 3, diasAtras: 2, estado: 'DIAGNOSTICO', prioridad: 'ALTA',
      problema: 'Se calienta y se apaga al abrir Zoom',
      diagnostico: null as any, tecnico: 'Marta', accesorios: ['Funda'],
    },
    {
      equipo: 6, diasAtras: 5, estado: 'NO_REPARABLE',
      problema: 'Se mojó con agua y ya no enciende',
      diagnostico: 'Placa con corrosión extendida en zona de alimentación. Reparación no rentable.',
      tipoFalla: 'Líquido', solucion: 'Se informa al cliente. Se cobra diagnóstico.',
      tecnico: 'Luis', diagnosticoCosto: 15, checklistExtra: { Carcasa: 'Malo' },
    },
  ]

  let secuencia = 0
  for (const t of seedTickets) {
    secuencia++
    const anio = new Date().getFullYear()
    const ingreso = diasAtras(t.diasAtras, 9 + (secuencia % 7))
    const entrega = t.diasReparacion ? sumarDias(ingreso, t.diasReparacion) : null
    const equipo = equipos[t.equipo]

    const ticket = await prisma.ticket.create({
      data: {
        numero: `T-${anio}-${String(secuencia).padStart(4, '0')}`,
        equipoId: equipo.id,
        clienteId: equipo.clienteId,
        estado: t.estado,
        prioridad: t.prioridad ?? 'NORMAL',
        problemaReportado: t.problema,
        diagnostico: t.diagnostico ?? null,
        tipoFalla: t.tipoFalla ?? null,
        solucion: t.solucion ?? null,
        tecnico: t.tecnico ?? null,
        accesorios: JSON.stringify(t.accesorios ?? []),
        checklist: JSON.stringify(checklistBase(t.checklistExtra)),
        costoManoObra: t.manoObra ?? 0,
        costoDiagnostico: t.diagnosticoCosto ?? 0,
        garantiaDias: t.garantiaDias ?? 0,
        fechaIngreso: ingreso,
        fechaPromesa: t.estado === 'ENTREGADO' ? entrega : sumarDias(ingreso, 7),
        fechaEntrega: t.estado === 'ENTREGADO' ? entrega : null,
        repuestos: t.repuestos ? { create: t.repuestos } : undefined,
      },
    })

    const camino = PROGRESO[t.estado] ?? ['RECIBIDO']
    const inicioEventos = ingreso.getTime()
    const finEventos = entrega
      ? entrega.getTime()
      : t.diasListo
        ? diasAtras(t.diasListo).getTime()
        : Date.now()
    const duracion = Math.max(0, finEventos - inicioEventos)

    for (let i = 0; i < camino.length; i++) {
      const estado = camino[i]
      const cuando = new Date(inicioEventos + (duracion * i) / Math.max(1, camino.length - 1))
      await prisma.ticketEvento.create({
        data: {
          ticketId: ticket.id,
          tipo: 'ESTADO',
          estado,
          nota: NOTA_ESTADO[estado],
          usuario: i === 0 ? 'recepción' : (t.tecnico ?? 'sistema'),
          createdAt: i === camino.length - 1 ? (entrega ?? cuando) : cuando,
        },
      })
    }

    // Notas extra para que el timeline se vea vivo.
    if (t.estado === 'ESPERANDO_REPUESTO') {
      await prisma.ticketEvento.create({
        data: {
          ticketId: ticket.id,
          tipo: 'NOTA',
          nota: 'Proveedor confirma entrega del repuesto en 3 días hábiles.',
          usuario: 'compras',
          createdAt: sumarDias(ingreso, 2),
        },
      })
    }
    if (t.estado === 'EN_TERCERO') {
      await prisma.ticketEvento.create({
        data: {
          ticketId: ticket.id,
          tipo: 'NOTA',
          nota: 'Se entrega al laboratorio con copia del diagnóstico. Guía interna #118.',
          usuario: 'recepción',
          createdAt: sumarDias(ingreso, 2),
        },
      })
    }
    if (t.estado === 'ENTREGADO' && t.garantiaDias) {
      await prisma.ticketEvento.create({
        data: {
          ticketId: ticket.id,
          tipo: 'NOTA',
          nota: `Se entrega con ${t.garantiaDias} días de garantía sobre la reparación.`,
          usuario: 'recepción',
          createdAt: entrega!,
        },
      })
    }
  }

  // Traslado activo: el ASUS ROG sigue en el laboratorio externo.
  const enTercero = await prisma.ticket.findFirst({ where: { estado: 'EN_TERCERO' } })
  if (enTercero) {
    await prisma.traslado.create({
      data: {
        ticketId: enTercero.id,
        terceroId: terceroLab.id,
        nombreTercero: terceroLab.nombre,
        contacto: terceroLab.contacto,
        telefono: terceroLab.telefono,
        motivo: 'Reparación de placa madre',
        medioEnvio: 'Mensajería',
        guia: 'GUIA-2026-118',
        responsableEnvio: 'Recepción',
        receptor: 'Ing. Ríos',
        costoEnvio: 8,
        fechaSalida: diasAtras(5),
        fechaEstimadaRetorno: new Date(Date.now() + 4 * DIA),
        checklistSalida: JSON.stringify(checklistEstado({ Carcasa: 'Regular' })),
        notas: 'Se envía con el diagnóstico impreso y el cargador.',
      },
    })
  }

  // Traslado ya cerrado: la MacBook Air fue y volvió del servicio técnico.
  const cerrado = await prisma.ticket.findFirst({ where: { numero: 'T-2026-0004' } })
  const servicioCentral = await prisma.tercero.findFirst({
    where: { nombre: 'Servicio Técnico Central' },
  })
  if (cerrado && servicioCentral) {
    await prisma.traslado.create({
      data: {
        ticketId: cerrado.id,
        terceroId: servicioCentral.id,
        nombreTercero: servicioCentral.nombre,
        contacto: servicioCentral.contacto,
        telefono: servicioCentral.telefono,
        motivo: 'Prueba de puertos de carga',
        medioEnvio: 'En persona',
        responsableEnvio: 'Marta',
        receptor: 'Marta López',
        costoEnvio: 0,
        fechaSalida: diasAtras(80),
        fechaEstimadaRetorno: diasAtras(74),
        fechaRetorno: diasAtras(76),
        checklistSalida: JSON.stringify(checklistEstado()),
        checklistRetorno: JSON.stringify(checklistEstado({ Carcasa: 'Regular' })),
        recibidoPor: 'Marta',
        notas: 'Se llevó para probar los dos puertos USB-C con cargador original.',
        notasRetorno: 'Puertos limpios y funcionales. Regresó sin golpes ni accesorios faltantes.',
      },
    })
  }

  const total = await prisma.ticket.count()
  console.log(`Listo: ${clientes.length} clientes, ${equipos.length} equipos, ${total} tickets.`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
