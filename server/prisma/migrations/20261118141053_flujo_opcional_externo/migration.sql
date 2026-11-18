-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Mantenimiento" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "equipoId" INTEGER NOT NULL,
    "fecha" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "trabajoRealizado" TEXT,
    "pendiente" TEXT,
    "solucion" TEXT,
    "tareas" TEXT,
    "estadoAntes" TEXT,
    "estadoDespues" TEXT,
    "checklistAntes" TEXT,
    "checklistDespues" TEXT,
    "resultado" TEXT NOT NULL DEFAULT 'EN_PROCESO',
    "mantenimientoListo" BOOLEAN NOT NULL DEFAULT false,
    "envioOmitido" BOOLEAN NOT NULL DEFAULT false,
    "fechaRevision" DATETIME,
    "fechaCierre" DATETIME,
    "enviadoA" TEXT,
    "motivoEnvio" TEXT,
    "medioEnvio" TEXT,
    "guia" TEXT,
    "responsableEnvio" TEXT,
    "receptor" TEXT,
    "fechaEnvio" DATETIME,
    "fechaEstimadaRetorno" DATETIME,
    "fechaRetorno" DATETIME,
    "recibidoPor" TEXT,
    "condicionAntes" TEXT,
    "condicionDespues" TEXT,
    "notasEnvio" TEXT,
    "notasRetorno" TEXT,
    "costoManoObra" REAL NOT NULL DEFAULT 0,
    "costoRepuestos" REAL NOT NULL DEFAULT 0,
    "costoEnvio" REAL NOT NULL DEFAULT 0,
    "notas" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Mantenimiento_equipoId_fkey" FOREIGN KEY ("equipoId") REFERENCES "Equipo" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Mantenimiento" ("checklistAntes", "checklistDespues", "condicionAntes", "condicionDespues", "costoEnvio", "costoManoObra", "costoRepuestos", "createdAt", "enviadoA", "equipoId", "estadoAntes", "estadoDespues", "fecha", "fechaCierre", "fechaEnvio", "fechaEstimadaRetorno", "fechaRetorno", "fechaRevision", "guia", "id", "medioEnvio", "motivoEnvio", "notas", "notasEnvio", "notasRetorno", "pendiente", "receptor", "recibidoPor", "responsableEnvio", "resultado", "solucion", "tareas", "trabajoRealizado", "updatedAt") SELECT "checklistAntes", "checklistDespues", "condicionAntes", "condicionDespues", "costoEnvio", "costoManoObra", "costoRepuestos", "createdAt", "enviadoA", "equipoId", "estadoAntes", "estadoDespues", "fecha", "fechaCierre", "fechaEnvio", "fechaEstimadaRetorno", "fechaRetorno", "fechaRevision", "guia", "id", "medioEnvio", "motivoEnvio", "notas", "notasEnvio", "notasRetorno", "pendiente", "receptor", "recibidoPor", "responsableEnvio", "resultado", "solucion", "tareas", "trabajoRealizado", "updatedAt" FROM "Mantenimiento";
DROP TABLE "Mantenimiento";
ALTER TABLE "new_Mantenimiento" RENAME TO "Mantenimiento";
CREATE INDEX "Mantenimiento_equipoId_idx" ON "Mantenimiento"("equipoId");
CREATE INDEX "Mantenimiento_resultado_idx" ON "Mantenimiento"("resultado");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
