import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()
const DIA = 1000 * 60 * 60 * 24
const hace = (dias: number) => new Date(Date.now() - dias * DIA)
const en = (dias: number) => new Date(Date.now() + dias * DIA)

const COMPONENTES = [
  'Pantalla',
  'Teclado',
  'Bisagras',
  'Carcasa',
  'Marcas / golpes',
  'Puertos',
  'Enciende',
  'Batería',
  'Cargador',
]

const todoBien = () => Object.fromEntries(COMPONENTES.map((item) => [item, 'BIEN']))

async function main() {
  console.log('Limpiando datos anteriores...')
  await prisma.mantenimiento.deleteMany()
  await prisma.equipo.deleteMany()

  const dell = await prisma.equipo.create({
    data: {
      numeroSerie: 'DL-5420-7712',
      tipo: 'Laptop',
      marca: 'Dell',
      modelo: 'Latitude 5420',
    },
  })
  const hp = await prisma.equipo.create({
    data: {
      numeroSerie: 'HP-ED-9021',
      tipo: 'Desktop',
      marca: 'HP',
      modelo: 'EliteDesk 800 G4',
    },
  })
  const epson = await prisma.equipo.create({
    data: {
      numeroSerie: 'EP-L3250-118',
      tipo: 'Impresora',
      marca: 'Epson',
      modelo: 'EcoTank L3250',
    },
  })
  const lenovo = await prisma.equipo.create({
    data: {
      numeroSerie: 'LN-T14-4450',
      tipo: 'Laptop',
      marca: 'Lenovo',
      modelo: 'ThinkPad T14',
    },
  })
  const monitor = await prisma.equipo.create({
    data: {
      numeroSerie: 'LG-24-3320',
      tipo: 'Monitor',
      marca: 'LG',
      modelo: '24MP400',
    },
  })

  // Dell: historial de tres mantenimientos.
  await prisma.mantenimiento.create({
    data: {
      equipoId: dell.id,
      fecha: hace(90),
      fechaRevision: hace(90),
      fechaCierre: hace(89),
      resultado: 'RESUELTO',
      mantenimientoListo: true,
      envioOmitido: true,
      tareas: JSON.stringify([
        'Limpieza de ventilador',
        'Cambio de pasta térmica',
        'Pruebas de funcionamiento',
      ]),
      estadoAntes: 'REGULAR',
      estadoDespues: 'BUENO',
      checklistAntes: JSON.stringify({ ...todoBien(), Batería: 'DETALLE' }),
      checklistDespues: JSON.stringify(todoBien()),
      trabajoRealizado: 'Mantenimiento preventivo: limpieza de ventilador y cambio de pasta térmica.',
      solucion: 'Equipo limpio y temperaturas normales.',
      costoManoObra: 20,
    },
  })
  await prisma.mantenimiento.create({
    data: {
      equipoId: dell.id,
      fecha: hace(40),
      fechaRevision: hace(40),
      fechaCierre: hace(38),
      resultado: 'RESUELTO',
      mantenimientoListo: true,
      envioOmitido: true,
      tareas: JSON.stringify([
        'Cambio de pieza',
        'Reinstalación del sistema',
        'Actualización de drivers',
      ]),
      estadoAntes: 'REGULAR',
      estadoDespues: 'BUENO',
      trabajoRealizado: 'Cambio de disco y reinstalación del sistema.',
      solucion: 'SSD de 480 GB instalado, Windows 11 y drivers al día.',
      costoManoObra: 25,
      costoRepuestos: 45,
    },
  })
  await prisma.mantenimiento.create({
    data: {
      equipoId: dell.id,
      fecha: hace(3),
      fechaRevision: hace(3),
      resultado: 'EN_PROCESO',
      tareas: JSON.stringify(['Revisión de batería', 'Pruebas de funcionamiento']),
      estadoAntes: 'REGULAR',
      checklistAntes: JSON.stringify({
        ...todoBien(),
        Batería: 'MAL',
        'Marcas / golpes': 'DETALLE',
      }),
      trabajoRealizado: 'Revisión por apagones repentinos.',
      pendiente: 'Probar con una batería nueva y dejar en pruebas 24 horas.',
      costoManoObra: 10,
    },
  })

  // HP: se envió a un laboratorio y ya regresó.
  await prisma.mantenimiento.create({
    data: {
      equipoId: hp.id,
      fecha: hace(24),
      fechaRevision: hace(24),
      fechaCierre: hace(9),
      resultado: 'RESUELTO',
      mantenimientoListo: true,
      tareas: JSON.stringify(['Cambio de pieza', 'Pruebas de funcionamiento']),
      estadoAntes: 'REGULAR',
      estadoDespues: 'BUENO',
      checklistAntes: JSON.stringify({
        ...todoBien(),
        Carcasa: 'DETALLE',
        'Marcas / golpes': 'DETALLE',
        Enciende: 'MAL',
        Batería: 'NA',
        Cargador: 'NA',
      }),
      checklistDespues: JSON.stringify({
        ...todoBien(),
        Batería: 'NA',
        Cargador: 'NA',
      }),
      trabajoRealizado: 'Diagnóstico por apagones y revisión de la fuente de poder.',
      solucion: 'Placa revisada por el laboratorio; equipo estable desde el regreso.',
      enviadoA: 'Laboratorio Central',
      motivoEnvio: 'Reparación de placa',
      medioEnvio: 'Mensajería',
      guia: 'GUIA-8842',
      responsableEnvio: 'María',
      receptor: 'Ing. López',
      fechaEnvio: hace(22),
      fechaEstimadaRetorno: hace(12),
      fechaRetorno: hace(9),
      recibidoPor: 'María',
      condicionAntes: 'Encendía y se apagaba solo a los pocos minutos.',
      condicionDespues: 'Regresó encendiendo estable, sin apagones en pruebas.',
      notasEnvio: 'Se envió con fuente de poder y cable de corriente.',
      notasRetorno: 'Repararon una soldadura de la placa. Incluye informe.',
      costoManoObra: 25,
      costoRepuestos: 30,
      costoEnvio: 12,
    },
  })

  // Epson: fuera del taller, pendiente de regreso.
  await prisma.mantenimiento.create({
    data: {
      equipoId: epson.id,
      fecha: hace(6),
      fechaRevision: hace(6),
      resultado: 'EN_PROCESO',
      mantenimientoListo: true,
      tareas: JSON.stringify(['Limpieza interna', 'Pruebas de funcionamiento']),
      estadoAntes: 'REGULAR',
      checklistAntes: JSON.stringify({
        Pantalla: 'NA',
        Teclado: 'NA',
        Bisagras: 'NA',
        Carcasa: 'BIEN',
        'Marcas / golpes': 'DETALLE',
        Puertos: 'BIEN',
        Enciende: 'BIEN',
        Batería: 'NA',
        Cargador: 'NA',
      }),
      trabajoRealizado: 'Limpieza de cabezales y prueba de inyectores.',
      pendiente: 'El negro no sale parejo; se envió a servicio externo.',
      enviadoA: 'Servicio Epson',
      motivoEnvio: 'Reparación de cabezal',
      medioEnvio: 'En persona',
      responsableEnvio: 'Carlos',
      receptor: 'Mesa de servicio Epson',
      fechaEnvio: hace(5),
      fechaEstimadaRetorno: en(4),
      condicionAntes: 'Enciende y copia bien, pero no imprime negro. Cabezal obstruido.',
      condicionDespues: null,
      notasEnvio: 'Se pidió presupuesto antes de reparar. Lleva tinta incluida.',
      costoEnvio: 8,
      costoManoObra: 10,
    },
  })

  await prisma.mantenimiento.create({
    data: {
      equipoId: lenovo.id,
      fecha: hace(12),
      fechaRevision: hace(12),
      fechaCierre: hace(10),
      resultado: 'SIN_SOLUCION',
      mantenimientoListo: true,
      envioOmitido: true,
      tareas: JSON.stringify(['Pruebas de funcionamiento']),
      estadoAntes: 'MALO',
      estadoDespues: 'MALO',
      checklistAntes: JSON.stringify({
        ...todoBien(),
        Carcasa: 'DETALLE',
        Enciende: 'MAL',
        Batería: 'DETALLE',
      }),
      trabajoRealizado: 'Diagnóstico de placa madre por equipo que no enciende.',
      pendiente: 'No se pudo reparar: repuesto descontinuado.',
      solucion: 'Corto interno en la placa. Se devuelve sin reparación.',
      costoManoObra: 15,
    },
  })

  await prisma.mantenimiento.create({
    data: {
      equipoId: monitor.id,
      fecha: hace(60),
      fechaRevision: hace(60),
      fechaCierre: hace(58),
      resultado: 'RESUELTO',
      mantenimientoListo: true,
      envioOmitido: true,
      tareas: JSON.stringify(['Cambio de pieza', 'Pruebas de funcionamiento']),
      estadoAntes: 'REGULAR',
      estadoDespues: 'BUENO',
      trabajoRealizado: 'Cambio de fuente de alimentación.',
      solucion: 'Monitor enciende y funciona estable.',
      costoManoObra: 10,
      costoRepuestos: 18,
    },
  })

  const [equipos, mantenimientos] = await Promise.all([
    prisma.equipo.count(),
    prisma.mantenimiento.count(),
  ])
  console.log(`Listo: ${equipos} equipos, ${mantenimientos} mantenimientos.`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
