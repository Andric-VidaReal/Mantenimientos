-- AlterTable
ALTER TABLE "Mantenimiento" ADD COLUMN "fechaCierre" DATETIME;
ALTER TABLE "Mantenimiento" ADD COLUMN "fechaEstimadaRetorno" DATETIME;
ALTER TABLE "Mantenimiento" ADD COLUMN "fechaRevision" DATETIME;
ALTER TABLE "Mantenimiento" ADD COLUMN "guia" TEXT;
ALTER TABLE "Mantenimiento" ADD COLUMN "medioEnvio" TEXT;
ALTER TABLE "Mantenimiento" ADD COLUMN "motivoEnvio" TEXT;
ALTER TABLE "Mantenimiento" ADD COLUMN "notasEnvio" TEXT;
ALTER TABLE "Mantenimiento" ADD COLUMN "notasRetorno" TEXT;
ALTER TABLE "Mantenimiento" ADD COLUMN "receptor" TEXT;
ALTER TABLE "Mantenimiento" ADD COLUMN "recibidoPor" TEXT;
ALTER TABLE "Mantenimiento" ADD COLUMN "responsableEnvio" TEXT;
