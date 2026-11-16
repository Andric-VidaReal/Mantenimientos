# Taller — Registro de Mantenimientos

Sistema para registrar el ingreso, diagnóstico, reparación y entrega de equipos en un taller.
Funciona **local**: la base de datos es un archivo SQLite, sin servidores ni cuentas en la nube.

## Ya funciona

- **Tickets** con número legible (`T-2026-0001`), estados, prioridad y técnico.
- **Equipo como entidad propia** (número de serie único) → historial y reincidencias automáticas.
- **Problema reportado por el usuario**, **problema encontrado (diagnóstico)** y **solución aplicada**, separados.
- **Checklist de recepción y salida** (cómo llegó / cómo se entrega) + accesorios entregados.
- **Repuestos usados** con costo, mano de obra y costo de diagnóstico → total calculado.
- **Bitácora (timeline)** de cada cambio de estado y notas.
- **Traslados a externos**: cada envío a un taller o laboratorio queda como un movimiento con
  motivo, cómo se envió (en persona, mensajería, courier), quién lo llevó, quién lo recibió,
  número de guía, costo, fecha de salida, retorno estimado y real, checklist de cómo salió y
  cómo regresó, y notas. El estado del ticket pasa a *En tercero* al enviar y a *En reparación*
  al registrar el retorno. Se pueden registrar varios traslados por ticket.
- **Panel** con tickets abiertos, listos, esperando repuesto, en tercero, ingresos del mes,
  promedio de reparación, equipos sin retirar y reincidentes.
- **Búsqueda global** por ticket, serie, cliente, teléfono, marca, modelo, falla o solución.
- **Exportar** todo a JSON (respaldo), **importar** ese JSON, y exportar **CSV** para Excel.

## Arrancar

```powershell
npm run dev
```

Abre **http://localhost:5173** (el frontend) — la API queda en http://localhost:4000.

La base arranca **vacía**, lista para cargar datos reales. Si quieres ver el sistema con
información de prueba, ejecuta `npm run db:seed` (eso borra lo que haya y carga 18 tickets de
ejemplo).

Si PowerShell bloquea `npm` (`npm.ps1 cannot be loaded`), ejecuta una vez:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

o usa `npm.cmd` en lugar de `npm`.

### Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | Levanta API + interfaz con recarga automática |
| `npm run db:seed` | Borra y recarga los datos de ejemplo |
| `npm run db:reset` | Borra la base, reaplica migraciones y siembra datos |
| `npm run db:studio` | Abre Prisma Studio (ver/editar tablas en el navegador) |
| `npm run build` | Compila servidor y frontend |
| `npm start` | Sirve todo (API + interfaz) en el puerto 4000 |

## Publicarlo para uso real

1. `npm run build`
2. `npm start`
3. Abrir **http://localhost:4000**

En ese modo un solo proceso sirve la API y la interfaz. Se puede abrir desde otra PC de la
misma red con `http://IP-DE-ESTA-PC:4000` (Windows pedirá permitir Node en el firewall).

## Estructura

```
server/                 API (Express + TypeScript + Prisma)
  prisma/schema.prisma  Modelo de datos
  prisma/seed.ts        Datos de ejemplo
  src/routes/           tickets, equipos, clientes, dashboard, export/import
client/                 Interfaz (React + TypeScript + Vite)
  src/pages/            Dashboard, Tickets, NuevoTicket, TicketDetalle, Equipos
  src/api.ts            Cliente HTTP, formato de moneda y fechas
  src/constants.ts      Estados, tipos de falla, checklist, accesorios
server/prisma/dev.db    Base de datos SQLite (se crea sola)
```

## Modelo de datos

```
Cliente 1─N Equipo 1─N Ticket 1─N TicketEvento
                          ├─N RepuestoUsado
                          ├─N Traslado N─1 Tercero
                          └─N (checklist y accesorios en JSON)
```

El **equipo** guarda el número de serie único. Por eso un mismo equipo puede tener muchos
tickets y el historial se arma solo: reincidencias, garantías y "¿ya lo habían traído?".

## API (resumen)

```
GET    /api/tickets?q=&estado=&page=      GET  /api/tickets/:id
POST   /api/tickets                       PATCH /api/tickets/:id
POST   /api/tickets/:id/estado            POST /api/tickets/:id/eventos
POST   /api/tickets/:id/repuestos         DELETE /api/tickets/:id/repuestos/:id
POST   /api/tickets/:id/traslados         PATCH /api/tickets/:id/traslados/:id/retorno
GET    /api/terceros                      POST /api/terceros
GET    /api/equipos?q=                    GET  /api/equipos/lookup?sn=
GET    /api/clientes                      GET  /api/dashboard
GET    /api/export                        GET  /api/export/tickets.csv
POST   /api/import
```

## Respaldos

- **Copia de seguridad completa:** botón/endpoint `/api/export` → archivo JSON con todo.
- **Copia física:** cerrar la app y copiar `server/prisma/dev.db`.
- **Importar:** `/api/import` con el JSON exportado (no duplica tickets ni equipos).

## Personalizar

- **Moneda:** `client/src/api.ts` (función `money`).
- **Nombre del taller:** `client/src/components/Layout.tsx`.
- **Estados, tipos de falla, checklist y accesorios:** `client/src/constants.ts` y
  `server/src/lib/estados.ts` (mantener ambos alineados).
- **Puerto de la API:** `server/.env` (`PORT`).

## Siguientes pasos sugeridos

1. **Adjuntos/fotos** (antes y después) — la evidencia visual evita discusiones.
2. **Comprobante en PDF** para el cliente (con garantía y checklist de salida).
3. **Etiqueta con QR** por ticket para pegar al equipo.
4. **Usuarios y roles** (recepción / técnico / administrador) si lo usan varias personas.
5. **Importador de Excel** para los registros viejos.
6. Si algún día son varias PCs a la vez: migrar de SQLite a PostgreSQL (Prisma lo facilita).
