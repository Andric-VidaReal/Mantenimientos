/*
  Warnings:

  - You are about to drop the column `enviadoA` on the `Ticket` table. All the data in the column will be lost.
  - You are about to drop the column `fechaEnvio` on the `Ticket` table. All the data in the column will be lost.
  - You are about to drop the column `fechaRetorno` on the `Ticket` table. All the data in the column will be lost.
  - You are about to drop the column `terceroId` on the `Ticket` table. All the data in the column will be lost.

*/
-- CreateTable
CREATE TABLE "Traslado" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "ticketId" INTEGER NOT NULL,
    "terceroId" INTEGER,
    "nombreTercero" TEXT NOT NULL,
    "contacto" TEXT,
    "telefono" TEXT,
    "motivo" TEXT NOT NULL DEFAULT 'Reparación externa',
    "medioEnvio" TEXT NOT NULL DEFAULT 'En persona',
    "guia" TEXT,
    "responsableEnvio" TEXT,
    "receptor" TEXT,
    "costoEnvio" REAL NOT NULL DEFAULT 0,
    "fechaSalida" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fechaEstimadaRetorno" DATETIME,
    "fechaRetorno" DATETIME,
    "checklistSalida" TEXT,
    "checklistRetorno" TEXT,
    "recibidoPor" TEXT,
    "notas" TEXT,
    "notasRetorno" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Traslado_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES "Ticket" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Traslado_terceroId_fkey" FOREIGN KEY ("terceroId") REFERENCES "Tercero" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Ticket" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "numero" TEXT NOT NULL,
    "equipoId" INTEGER NOT NULL,
    "clienteId" INTEGER,
    "estado" TEXT NOT NULL DEFAULT 'RECIBIDO',
    "prioridad" TEXT NOT NULL DEFAULT 'NORMAL',
    "problemaReportado" TEXT NOT NULL,
    "diagnostico" TEXT,
    "tipoFalla" TEXT,
    "solucion" TEXT,
    "accesorios" TEXT,
    "checklist" TEXT,
    "costoManoObra" REAL NOT NULL DEFAULT 0,
    "costoDiagnostico" REAL NOT NULL DEFAULT 0,
    "garantiaDias" INTEGER NOT NULL DEFAULT 0,
    "tecnico" TEXT,
    "fechaIngreso" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fechaPromesa" DATETIME,
    "fechaEntrega" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Ticket_equipoId_fkey" FOREIGN KEY ("equipoId") REFERENCES "Equipo" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Ticket_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Ticket" ("accesorios", "checklist", "clienteId", "costoDiagnostico", "costoManoObra", "createdAt", "diagnostico", "equipoId", "estado", "fechaEntrega", "fechaIngreso", "fechaPromesa", "garantiaDias", "id", "numero", "prioridad", "problemaReportado", "solucion", "tecnico", "tipoFalla", "updatedAt") SELECT "accesorios", "checklist", "clienteId", "costoDiagnostico", "costoManoObra", "createdAt", "diagnostico", "equipoId", "estado", "fechaEntrega", "fechaIngreso", "fechaPromesa", "garantiaDias", "id", "numero", "prioridad", "problemaReportado", "solucion", "tecnico", "tipoFalla", "updatedAt" FROM "Ticket";
DROP TABLE "Ticket";
ALTER TABLE "new_Ticket" RENAME TO "Ticket";
CREATE UNIQUE INDEX "Ticket_numero_key" ON "Ticket"("numero");
CREATE INDEX "Ticket_estado_idx" ON "Ticket"("estado");
CREATE INDEX "Ticket_equipoId_idx" ON "Ticket"("equipoId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE INDEX "Traslado_ticketId_idx" ON "Traslado"("ticketId");
