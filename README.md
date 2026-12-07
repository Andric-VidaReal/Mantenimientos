# Vida Real — Inventario y Mantenimiento

Recreación local del sistema de inventario **Snipe-IT** (el que usa *serviciositc.com*),
en español y con el flujo de mantenimiento del taller integrado.

Funciona **local**: la base de datos es un archivo SQLite, sin nube ni cuentas externas.
La recreación es **estructural**: el sistema viene sin datos (equipos, personas, licencias…),
listo para cargar los reales.

## Módulos

### Inventario
- **Equipos** con etiqueta de activo, número de serie, modelo, categoría, estado, empresa,
  localización, proveedor, persona asignada, compra, garantía, vida útil y especificaciones
  (SO, RAM, CPU, GPU, año, almacenamiento, perfil, responsable).
- **Licencias** de software con asientos, clave de producto, vencimiento y registro.
- **Accesorios** que se prestan y regresan, con existencia y mínimo.
- **Consumibles** que se gastan, con existencia y mínimo.
- **Componentes** con número de serie propio (RAM, discos, cargadores).

### Mantenimiento
- Historial por equipo, con tipo (mantenimiento, reparación, mejora, calibración…), título,
  proveedor, fechas de inicio y fin, garantía y costo.
- **Tareas con un clic** y **checklist de condición** por componente (Bien / Detalle / Mal / N/A).
- **Envío a externo opcional** con destino, motivo, guía, receptor y fechas.
- **Regreso** con checklist de cómo volvió.
- **Costos opcionales**: mano de obra, repuestos y envío.
- Resultado final: *En revisión*, *Resuelto* o *Sin solución*.

### Personas y catálogos
- **Usuarios**, **Departamentos**.
- **Localizaciones** (con jerarquía), **Categorías**, **Modelos**, **Fabricantes**,
  **Proveedores**, **Empresas** y **Estados** con color.

## Arrancar

```powershell
npm run dev
```

Abre **http://localhost:5173** (interfaz) — la API queda en http://localhost:4000.

La base arranca **vacía**. Para crear solo la estructura mínima (estados y categorías):

```powershell
npm run db:base
```

Si quieres ver el sistema con datos de ejemplo: `npm run db:seed`.
Para vaciarlo otra vez: `npm run db:clear`.

Si PowerShell bloquea `npm`, usa `npm.cmd` o ejecuta una vez:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

### Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | Levanta API + interfaz con recarga automática |
| `npm run db:base` | Crea estados y categorías base (sin datos de negocio) |
| `npm run db:seed` | Borra y recarga los datos de ejemplo |
| `npm run db:clear` | Borra todos los registros |
| `npm run db:reset` | Borra la base, reaplica migraciones y siembra datos |
| `npm run db:studio` | Abre Prisma Studio |
| `npm run build` | Compila servidor y frontend |
| `npm start` | Sirve todo (API + interfaz) en el puerto 4000 |

## Publicarlo para uso real

1. `npm run build`
2. `npm start`
3. Abrir **http://localhost:4000**

En ese modo un solo proceso sirve la API y la interfaz.

## Estructura

```
server/                 API (Express + TypeScript + Prisma)
  prisma/schema.prisma  Modelo de datos
  prisma/base.ts        Estructura mínima (estados y categorías)
  prisma/seed.ts        Datos de ejemplo
  src/routes/
    equipos.ts          Equipos y su historial
    mantenimientos.ts   Mantenimientos, externos y resultados
    usuarios.ts         Personas
    catalogos.ts        Empresas, localizaciones, departamentos, fabricantes,
                        proveedores, categorías, modelos y estados
    inventario.ts       Licencias, accesorios, consumibles y componentes
    crud.ts             Fábrica CRUD reutilizable
    dashboard.ts        Resumen
client/                 Interfaz (React + TypeScript + Vite)
  src/pages/            Panel, Equipos, EquipoForm, EquipoDetalle,
                        Mantenimientos, MantenimientoDetalle, Externos,
                        Usuarios, Catalogos, Inventario
  src/components/       Layout, RecursoPage, Progreso, ChecklistEquipo,
                        ResultadoBadge, Confirmar
  src/api.ts            Cliente HTTP, moneda y fechas
  src/constants.ts      Tipos, tareas, checklist y resultados
server/prisma/dev.db    Base de datos SQLite (se crea sola)
```

## Modelo de datos

```
Empresa ─┬─ Equipo ── Mantenimiento ── Proveedor
Localizacion ─┼─ Equipo
Departamento ─┴─ Usuario

Categoria ─┬─ Modelo ── Fabricante
           ├─ Licencia
           ├─ Accesorio
           ├─ Consumible
           └─ Componente

Equipo 1─N Mantenimiento
```

El **equipo** guarda etiqueta y número de serie únicos, y se relaciona con modelo, categoría,
estado, empresa, localización, proveedor y usuario asignado. Cada **mantenimiento** guarda el
tipo, el título, las fechas, el resultado, los datos del envío a externo, los checklists y los
costos. No hay tickets: el historial se arma solo por equipo.

## API (resumen)

```
GET/POST        /api/equipos
GET/PATCH/DELETE /api/equipos/:id
POST            /api/equipos/:id/mantenimientos

GET/POST        /api/mantenimientos
GET/PATCH/DELETE /api/mantenimientos/:id
GET             /api/mantenimientos/externos?estado=fuera|retornados|todos
GET             /api/mantenimientos/destinos
POST            /api/mantenimientos/:id/revision
POST            /api/mantenimientos/:id/resultado

GET/POST        /api/usuarios
GET/PATCH/DELETE /api/usuarios/:id

GET/POST        /api/{empresas,localizaciones,departamentos,fabricantes,
                    proveedores,categorias,modelos,estados}
GET/PATCH/DELETE /api/<recurso>/:id

GET/POST        /api/{licencias,accesorios,consumibles,componentes}
GET/PATCH/DELETE /api/<recurso>/:id

GET             /api/dashboard
```

## Copia de seguridad

Cerrar la app y copiar `server/prisma/dev.db`. Ese archivo contiene todo.

## Personalizar

- **Moneda:** `client/src/api.ts` (función `money`).
- **Nombre del sistema:** `client/src/components/Layout.tsx`.
- **Tipos de mantenimiento y resultados:** `client/src/constants.ts` y
  `server/src/lib/resultados.ts`.
- **Puerto de la API:** `server/.env` (`PORT`).

## Snipe-IT local (PHP)

Además de la app Node, el repositorio incluye una instalación real de
**Snipe-IT 6.0.12 en español** dentro de `snipeit/`, con MariaDB.

- **Requisitos:** XAMPP con PHP 8.2 y MariaDB.
- **Arrancar:** doble clic en `snipeit/iniciar-snipeit.bat`. Abre
  `http://<IP-de-tu-PC>:8000` (por ejemplo `http://192.168.7.86:8000`).
- **Detener:** `snipeit/detener-snipeit.bat`.
- **Datos de ejemplo:** `snipeit/crear-datos-ejemplo.php` (idempotente).
- **Cuentas:** `andric` / `0123456789` y `admin` / `VidaReal2026!`.
- **Funciones propias:** actas de entrega con DPI, firma y PDF; QR por equipo
  que abre su ficha; etiqueta imprimible con T/S/M; cinco estados con color.
- **Firewall:** si un teléfono no abre la dirección, ejecuta una vez
  `snipeit/permitir-firewall.bat`.

La carpeta `snipeit/app/vendor/`, el archivo `.env`, los respaldos y las
imágenes subidas **no** se versionan. En una copia nueva hay que:

1. Crear la base de datos `snipeit` en MariaDB.
2. Copiar `snipeit/app/.env.example` a `snipeit/app/.env` y configurar la base.
3. Ejecutar `composer install` dentro de `snipeit/app`.
4. Ejecutar `php artisan migrate --seed`.
5. Ejecutar `snipeit/crear-datos-ejemplo.php` para los datos de ejemplo.
