import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

/** Deja la base vacía, sin equipos ni mantenimientos. */
async function main() {
  await prisma.mantenimiento.deleteMany()
  await prisma.equipo.deleteMany()
  console.log('Base vacía: 0 equipos, 0 mantenimientos.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
