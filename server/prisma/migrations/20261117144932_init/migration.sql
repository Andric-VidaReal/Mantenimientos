-- CreateTable
CREATE TABLE "Equipo" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "numeroSerie" TEXT NOT NULL,
    "tipo" TEXT NOT NULL DEFAULT 'Laptop',
    "marca" TEXT,
    "modelo" TEXT,
    "notas" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Mantenimiento" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "equipoId" INTEGER NOT NULL,
    "fecha" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "trabajoRealizado" TEXT,
    "pendiente" TEXT,
    "solucion" TEXT,
    "resultado" TEXT NOT NULL DEFAULT 'EN_PROCESO',
    "enviadoA" TEXT,
    "fechaEnvio" DATETIME,
    "fechaRetorno" DATETIME,
    "condicionAntes" TEXT,
    "condicionDespues" TEXT,
    "costoManoObra" REAL NOT NULL DEFAULT 0,
    "costoRepuestos" REAL NOT NULL DEFAULT 0,
    "costoEnvio" REAL NOT NULL DEFAULT 0,
    "notas" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Mantenimiento_equipoId_fkey" FOREIGN KEY ("equipoId") REFERENCES "Equipo" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Equipo_numeroSerie_key" ON "Equipo"("numeroSerie");

-- CreateIndex
CREATE INDEX "Mantenimiento_equipoId_idx" ON "Mantenimiento"("equipoId");

-- CreateIndex
CREATE INDEX "Mantenimiento_resultado_idx" ON "Mantenimiento"("resultado");
