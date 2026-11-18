# Taller — Control de Mantenimientos

Sistema para llevar el control del mantenimiento de equipos **por número de serie**.
Funciona **local**: la base de datos es un archivo SQLite, sin servidores ni cuentas en la nube.

## Qué hace

- **Equipos por número de serie.** Solo la serie es obligatoria; además se indica qué es
  (laptop, desktop, impresora, monitor…), marca y modelo.
- **Historial por equipo.** Cada equipo acumula sus mantenimientos en el tiempo, con la fecha,
  lo que se le hizo y el costo.
- **Tareas con un clic.** Limpieza, pasta térmica, cambio de pieza, formateo… Solo se marca lo
  que se hizo. El detalle libre va en una única caja de **Notas**, sin campos repetidos.
- **Condición del equipo con checklist.** Pantalla, teclado, bisagras, carcasa, marcas/golpes,
  puertos, encendido, batería y cargador se marcan como *Bien*, *Detalle*, *Mal* o *N/A*, antes
  y después del trabajo. Hay un botón “Todo bien” y un campo breve de observaciones.
- **Resultado** al final: *En revisión*, *Resuelto* o *Sin solución*.
- **Envío a externo opcional.** Primero se termina el mantenimiento; solo entonces aparece la
  opción de enviarlo. Destino (sugiere talleres usados antes), motivo, cómo se envió, guía, quién
  lo llevó, quién lo recibe (o **N/A** si no se sabe), fechas de salida y regreso estimado.
- **Regreso.** Se habilita cuando el envío ya está guardado: fecha de regreso, quién lo recibió,
  checklist de cómo volvió y notas. Si el equipo no salió, solo se marca la condición al entregar.
- **Página Externos.** Lista de equipos enviados, con filtros *Fuera del taller*, *Retornados* y
  *Todos*, días transcurridos y estado.
- **Costos opcionales.** Se muestran al cerrar el flujo (resultado, regreso o mantenimiento sin
  envío). Mano de obra, repuestos y envío; solo se llenan si hubo gasto.
- **Checklist de avance.** Cuatro etapas con fecha: *Recibido* → *En revisión* → *Enviado a
  externo* (opcional) → *Resultado*. Se marca con un clic y se puede reabrir.
- **Panel** con equipos registrados, mantenimientos en curso, equipos fuera del taller y costos
  del mes.

## Arrancar

```powershell
npm run dev
```

Abre **http://localhost:5173** (el frontend) — la API queda en http://localhost:4000.

La base puede quedar **vacía**, lista para cargar equipos reales. Si quieres ver el sistema con
información de prueba, ejecuta `npm run db:seed` (borra lo que haya y carga 5 equipos con sus
mantenimientos de ejemplo). Para dejarla vacía otra vez, `npm run db:clear`.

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
| `npm run db:clear` | Borra todos los equipos y mantenimientos |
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
  src/routes/           equipos, mantenimientos, dashboard
client/                 Interfaz (React + TypeScript + Vite)
  src/pages/            Dashboard, Equipos, EquipoDetalle, MantenimientoDetalle, Externos
  src/components/       Layout, Progreso, ChecklistEquipo, ResultadoBadge
  src/api.ts            Cliente HTTP, formato de moneda y fechas
  src/constants.ts      Tipos de equipo, tareas, checklist y resultados
server/prisma/dev.db    Base de datos SQLite (se crea sola)
```

## Modelo de datos

```
Equipo 1─N Mantenimiento
```

El **equipo** guarda el número de serie único y su tipo. Cada **mantenimiento** guarda la fecha,
el trabajo realizado, lo pendiente, la solución, el resultado, los datos del envío a externo y
los costos. No hay tickets: el historial se arma solo por equipo.

## API (resumen)

```
GET    /api/equipos?q=                  POST   /api/equipos
GET    /api/equipos/:id                 PATCH  /api/equipos/:id
DELETE /api/equipos/:id
POST   /api/equipos/:id/mantenimientos
GET    /api/mantenimientos/externos?estado=fuera|retornados|todos
GET    /api/mantenimientos/destinos
GET    /api/mantenimientos/:id          PATCH  /api/mantenimientos/:id
POST   /api/mantenimientos/:id/revision
POST   /api/mantenimientos/:id/resultado
DELETE /api/mantenimientos/:id
GET    /api/dashboard
```

## Copia de seguridad

Cerrar la app y copiar `server/prisma/dev.db`. Ese archivo contiene todo.

## Personalizar

- **Moneda:** `client/src/api.ts` (función `money`).
- **Nombre del taller:** `client/src/components/Layout.tsx`.
- **Tipos de equipo y resultados:** `client/src/constants.ts` y
  `server/src/lib/resultados.ts` (mantener ambos alineados).
- **Puerto de la API:** `server/.env` (`PORT`).
