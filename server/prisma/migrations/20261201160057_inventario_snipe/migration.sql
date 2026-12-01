-- CreateTable
CREATE TABLE "Empresa" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "notas" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Localizacion" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "direccion" TEXT,
    "ciudad" TEXT,
    "provincia" TEXT,
    "pais" TEXT,
    "notas" TEXT,
    "padreId" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Localizacion_padreId_fkey" FOREIGN KEY ("padreId") REFERENCES "Localizacion" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Departamento" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "gerente" TEXT,
    "localizacionId" INTEGER,
    "notas" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Departamento_localizacionId_fkey" FOREIGN KEY ("localizacionId") REFERENCES "Localizacion" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Fabricante" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "url" TEXT,
    "soporteUrl" TEXT,
    "notas" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Proveedor" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "direccion" TEXT,
    "contacto" TEXT,
    "email" TEXT,
    "telefono" TEXT,
    "notas" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Categoria" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "tipo" TEXT NOT NULL DEFAULT 'EQUIPO',
    "notas" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Modelo" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "numeroModelo" TEXT,
    "fabricanteId" INTEGER,
    "categoriaId" INTEGER,
    "eolMeses" INTEGER,
    "notas" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Modelo_fabricanteId_fkey" FOREIGN KEY ("fabricanteId") REFERENCES "Fabricante" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Modelo_categoriaId_fkey" FOREIGN KEY ("categoriaId") REFERENCES "Categoria" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "EstadoEtiqueta" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "tipo" TEXT NOT NULL DEFAULT 'DEPLOYABLE',
    "color" TEXT NOT NULL DEFAULT '#4caf50',
    "predeterminado" BOOLEAN NOT NULL DEFAULT false,
    "notas" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Usuario" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "usuario" TEXT,
    "email" TEXT,
    "puesto" TEXT,
    "telefono" TEXT,
    "numeroEmpleado" TEXT,
    "departamentoId" INTEGER,
    "localizacionId" INTEGER,
    "responsableId" INTEGER,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "notas" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Usuario_departamentoId_fkey" FOREIGN KEY ("departamentoId") REFERENCES "Departamento" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Usuario_localizacionId_fkey" FOREIGN KEY ("localizacionId") REFERENCES "Localizacion" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Usuario_responsableId_fkey" FOREIGN KEY ("responsableId") REFERENCES "Usuario" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Licencia" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "categoriaId" INTEGER,
    "fabricanteId" INTEGER,
    "proveedorId" INTEGER,
    "empresaId" INTEGER,
    "claveProducto" TEXT,
    "asientos" INTEGER NOT NULL DEFAULT 1,
    "vencimiento" DATETIME,
    "emailRegistro" TEXT,
    "nombreRegistro" TEXT,
    "costo" REAL,
    "notas" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Licencia_categoriaId_fkey" FOREIGN KEY ("categoriaId") REFERENCES "Categoria" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Licencia_fabricanteId_fkey" FOREIGN KEY ("fabricanteId") REFERENCES "Fabricante" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Licencia_proveedorId_fkey" FOREIGN KEY ("proveedorId") REFERENCES "Proveedor" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Licencia_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Accesorio" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "categoriaId" INTEGER,
    "localizacionId" INTEGER,
    "empresaId" INTEGER,
    "proveedorId" INTEGER,
    "modeloNumero" TEXT,
    "cantidad" INTEGER NOT NULL DEFAULT 0,
    "minimo" INTEGER NOT NULL DEFAULT 0,
    "costo" REAL,
    "numeroOrden" TEXT,
    "fechaCompra" DATETIME,
    "notas" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Accesorio_categoriaId_fkey" FOREIGN KEY ("categoriaId") REFERENCES "Categoria" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Accesorio_localizacionId_fkey" FOREIGN KEY ("localizacionId") REFERENCES "Localizacion" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Accesorio_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Accesorio_proveedorId_fkey" FOREIGN KEY ("proveedorId") REFERENCES "Proveedor" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Consumible" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "categoriaId" INTEGER,
    "localizacionId" INTEGER,
    "empresaId" INTEGER,
    "proveedorId" INTEGER,
    "cantidad" INTEGER NOT NULL DEFAULT 0,
    "minimo" INTEGER NOT NULL DEFAULT 0,
    "costo" REAL,
    "numeroItem" TEXT,
    "notas" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Consumible_categoriaId_fkey" FOREIGN KEY ("categoriaId") REFERENCES "Categoria" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Consumible_localizacionId_fkey" FOREIGN KEY ("localizacionId") REFERENCES "Localizacion" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Consumible_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Consumible_proveedorId_fkey" FOREIGN KEY ("proveedorId") REFERENCES "Proveedor" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Componente" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "numeroSerie" TEXT,
    "categoriaId" INTEGER,
    "localizacionId" INTEGER,
    "empresaId" INTEGER,
    "proveedorId" INTEGER,
    "cantidad" INTEGER NOT NULL DEFAULT 0,
    "minimo" INTEGER NOT NULL DEFAULT 0,
    "numeroOrden" TEXT,
    "fechaCompra" DATETIME,
    "costo" REAL,
    "notas" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Componente_categoriaId_fkey" FOREIGN KEY ("categoriaId") REFERENCES "Categoria" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Componente_localizacionId_fkey" FOREIGN KEY ("localizacionId") REFERENCES "Localizacion" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Componente_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Componente_proveedorId_fkey" FOREIGN KEY ("proveedorId") REFERENCES "Proveedor" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Equipo" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "numeroSerie" TEXT NOT NULL,
    "etiqueta" TEXT,
    "tipo" TEXT NOT NULL DEFAULT 'Laptop',
    "marca" TEXT,
    "modelo" TEXT,
    "modeloEquipoId" INTEGER,
    "categoriaId" INTEGER,
    "estadoId" INTEGER,
    "empresaId" INTEGER,
    "localizacionId" INTEGER,
    "proveedorId" INTEGER,
    "asignadoUsuarioId" INTEGER,
    "asignadoLocalizacionId" INTEGER,
    "fechaCompra" DATETIME,
    "costoCompra" REAL,
    "numeroOrden" TEXT,
    "garantiaMeses" INTEGER,
    "eolMeses" INTEGER,
    "os" TEXT,
    "ram" TEXT,
    "cpu" TEXT,
    "gpu" TEXT,
    "anio" INTEGER,
    "almacenamiento" TEXT,
    "perfil" TEXT,
    "responsable" TEXT,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "notas" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Equipo_modeloEquipoId_fkey" FOREIGN KEY ("modeloEquipoId") REFERENCES "Modelo" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Equipo_categoriaId_fkey" FOREIGN KEY ("categoriaId") REFERENCES "Categoria" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Equipo_estadoId_fkey" FOREIGN KEY ("estadoId") REFERENCES "EstadoEtiqueta" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Equipo_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Equipo_localizacionId_fkey" FOREIGN KEY ("localizacionId") REFERENCES "Localizacion" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Equipo_proveedorId_fkey" FOREIGN KEY ("proveedorId") REFERENCES "Proveedor" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Equipo_asignadoUsuarioId_fkey" FOREIGN KEY ("asignadoUsuarioId") REFERENCES "Usuario" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Equipo_asignadoLocalizacionId_fkey" FOREIGN KEY ("asignadoLocalizacionId") REFERENCES "Localizacion" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Equipo" ("createdAt", "id", "marca", "modelo", "notas", "numeroSerie", "tipo", "updatedAt") SELECT "createdAt", "id", "marca", "modelo", "notas", "numeroSerie", "tipo", "updatedAt" FROM "Equipo";
DROP TABLE "Equipo";
ALTER TABLE "new_Equipo" RENAME TO "Equipo";
CREATE UNIQUE INDEX "Equipo_numeroSerie_key" ON "Equipo"("numeroSerie");
CREATE UNIQUE INDEX "Equipo_etiqueta_key" ON "Equipo"("etiqueta");
CREATE INDEX "Equipo_estadoId_idx" ON "Equipo"("estadoId");
CREATE INDEX "Equipo_categoriaId_idx" ON "Equipo"("categoriaId");
CREATE INDEX "Equipo_localizacionId_idx" ON "Equipo"("localizacionId");
CREATE TABLE "new_Mantenimiento" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "equipoId" INTEGER NOT NULL,
    "fecha" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "titulo" TEXT,
    "tipoMantenimiento" TEXT NOT NULL DEFAULT 'MANTENIMIENTO',
    "proveedorId" INTEGER,
    "fechaTerminacion" DATETIME,
    "garantia" BOOLEAN NOT NULL DEFAULT false,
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
    CONSTRAINT "Mantenimiento_equipoId_fkey" FOREIGN KEY ("equipoId") REFERENCES "Equipo" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Mantenimiento_proveedorId_fkey" FOREIGN KEY ("proveedorId") REFERENCES "Proveedor" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Mantenimiento" ("checklistAntes", "checklistDespues", "condicionAntes", "condicionDespues", "costoEnvio", "costoManoObra", "costoRepuestos", "createdAt", "enviadoA", "envioOmitido", "equipoId", "estadoAntes", "estadoDespues", "fecha", "fechaCierre", "fechaEnvio", "fechaEstimadaRetorno", "fechaRetorno", "fechaRevision", "guia", "id", "mantenimientoListo", "medioEnvio", "motivoEnvio", "notas", "notasEnvio", "notasRetorno", "pendiente", "receptor", "recibidoPor", "responsableEnvio", "resultado", "solucion", "tareas", "trabajoRealizado", "updatedAt") SELECT "checklistAntes", "checklistDespues", "condicionAntes", "condicionDespues", "costoEnvio", "costoManoObra", "costoRepuestos", "createdAt", "enviadoA", "envioOmitido", "equipoId", "estadoAntes", "estadoDespues", "fecha", "fechaCierre", "fechaEnvio", "fechaEstimadaRetorno", "fechaRetorno", "fechaRevision", "guia", "id", "mantenimientoListo", "medioEnvio", "motivoEnvio", "notas", "notasEnvio", "notasRetorno", "pendiente", "receptor", "recibidoPor", "responsableEnvio", "resultado", "solucion", "tareas", "trabajoRealizado", "updatedAt" FROM "Mantenimiento";
DROP TABLE "Mantenimiento";
ALTER TABLE "new_Mantenimiento" RENAME TO "Mantenimiento";
CREATE INDEX "Mantenimiento_equipoId_idx" ON "Mantenimiento"("equipoId");
CREATE INDEX "Mantenimiento_resultado_idx" ON "Mantenimiento"("resultado");
CREATE INDEX "Mantenimiento_tipoMantenimiento_idx" ON "Mantenimiento"("tipoMantenimiento");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "Empresa_nombre_key" ON "Empresa"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "Localizacion_nombre_key" ON "Localizacion"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "Departamento_nombre_key" ON "Departamento"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "Fabricante_nombre_key" ON "Fabricante"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "Proveedor_nombre_key" ON "Proveedor"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "Categoria_nombre_key" ON "Categoria"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "Modelo_nombre_fabricanteId_key" ON "Modelo"("nombre", "fabricanteId");

-- CreateIndex
CREATE UNIQUE INDEX "EstadoEtiqueta_nombre_key" ON "EstadoEtiqueta"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_usuario_key" ON "Usuario"("usuario");
