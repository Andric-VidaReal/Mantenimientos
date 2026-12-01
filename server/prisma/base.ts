import { PrismaClient } from '@prisma/client'

/**
 * Crea únicamente la estructura mínima para que el sistema funcione:
 * estados y categorías. No crea equipos, personas ni mantenimientos.
 *
 * Uso: npm run db:base
 */
const prisma = new PrismaClient()

const ESTADOS = [
  { nombre: 'Disponible', tipo: 'DEPLOYABLE', color: '#2196f3', predeterminado: true },
  { nombre: 'Asignado', tipo: 'DEPLOYABLE', color: '#4caf50', predeterminado: false },
  { nombre: 'Mantenimiento', tipo: 'PENDING', color: '#ff9800', predeterminado: false },
  { nombre: 'Obsoleto', tipo: 'UNDEPLOYABLE', color: '#f44336', predeterminado: false },
  { nombre: 'Baja/Donado', tipo: 'ARCHIVED', color: '#9c27b0', predeterminado: false },
]

const CATEGORIAS = [
  { nombre: 'Laptop', tipo: 'EQUIPO' },
  { nombre: 'Desktop', tipo: 'EQUIPO' },
  { nombre: 'Monitor', tipo: 'EQUIPO' },
  { nombre: 'Impresora', tipo: 'EQUIPO' },
  { nombre: 'Tablet', tipo: 'EQUIPO' },
  { nombre: 'Servidor', tipo: 'EQUIPO' },
  { nombre: 'Otro', tipo: 'EQUIPO' },
  { nombre: 'Accesorios', tipo: 'ACCESORIO' },
  { nombre: 'Consumibles', tipo: 'CONSUMIBLE' },
  { nombre: 'Componentes', tipo: 'COMPONENTE' },
  { nombre: 'Licencias', tipo: 'LICENCIA' },
]

async function main() {
  for (const estado of ESTADOS) {
    await prisma.estadoEtiqueta.upsert({
      where: { nombre: estado.nombre },
      update: {},
      create: estado,
    })
  }

  for (const categoria of CATEGORIAS) {
    await prisma.categoria.upsert({
      where: { nombre: categoria.nombre },
      update: {},
      create: categoria,
    })
  }

  const estados = await prisma.estadoEtiqueta.count()
  const categorias = await prisma.categoria.count()
  console.log(`Listo: ${estados} estados y ${categorias} categorías.`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
