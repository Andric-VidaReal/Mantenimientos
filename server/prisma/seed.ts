import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()
const DIA = 1000 * 60 * 60 * 24
const hace = (dias: number) => new Date(Date.now() - dias * DIA)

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
      resultado: 'RESUELTO',
      trabajoRealizado: 'Mantenimiento preventivo: limpieza de ventilador y cambio de pasta térmica.',
      solucion: 'Equipo limpio y temperaturas normales.',
      costoManoObra: 20,
    },
  })
  await prisma.mantenimiento.create({
    data: {
      equipoId: dell.id,
      fecha: hace(40),
      resultado: 'RESUELTO',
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
      resultado: 'EN_PROCESO',
      trabajoRealizado: 'Revisión por apagones repentinos.',
      pendiente: 'Probar con una batería nueva y dejar en pruebas 24 horas.',
      costoManoObra: 10,
    },
  })

  await prisma.mantenimiento.create({
    data: {
      equipoId: hp.id,
      fecha: hace(20),
      resultado: 'RESUELTO',
      trabajoRealizado: 'Limpieza interna y cambio de pasta térmica.',
      solucion: 'Ya no se apaga por temperatura.',
      costoManoObra: 20,
    },
  })

  // Epson: fuera del taller, pendiente de regreso.
  await prisma.mantenimiento.create({
    data: {
      equipoId: epson.id,
      fecha: hace(6),
      resultado: 'EN_PROCESO',
      trabajoRealizado: 'Limpieza de cabezales y prueba de inyectores.',
      pendiente: 'El negro no sale parejo; se envió a servicio externo.',
      enviadoA: 'Servicio Epson',
      fechaEnvio: hace(5),
      condicionAntes: 'Enciende y copia bien, pero no imprime negro. Cabezal obstruido.',
      condicionDespues: null,
      costoEnvio: 8,
      costoManoObra: 10,
    },
  })

  await prisma.mantenimiento.create({
    data: {
      equipoId: lenovo.id,
      fecha: hace(12),
      resultado: 'SIN_SOLUCION',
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
      resultado: 'RESUELTO',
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
