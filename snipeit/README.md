# Snipe-IT local — Sistema Inventario Vida Real.TV

Réplica fiel del sistema de inventario que usa `serviciositc.com`:
mismo software, misma versión (**Snipe-IT v6.0.12**), mismo idioma y mismos estilos.
Esta copia vive en tu PC, incluye **datos de ejemplo** para probar todos los módulos
y añade una mejora local: **actas de entrega con DPI, firma digital y PDF**.

## Abrir el sistema

1. Doble clic en **`iniciar-snipeit.bat`**
2. Se abre solo en el navegador en la dirección de tu red local,
   por ejemplo **http://192.168.7.86:8000**
3. En este mismo equipo también funciona **http://localhost:8000**.

Para cerrarlo: doble clic en **`detener-snipeit.bat`**.

> La primera vez que lo abras, el navegador puede tardar unos segundos.
> Si un teléfono no puede abrir la dirección, ejecuta una vez
> **`permitir-firewall.bat`** y acepta el permiso de administrador.
> También puedes permitir el programa PHP en el Firewall de Windows.

## Entrar

| Usuario | Contraseña | Nombre |
|---|---|---|
| `andric` | `0123456789` | Andric Castillo (superadministrador) |
| `admin` | `VidaReal2026!` | Administrador (respaldo) |

Puedes entrar con el usuario o con el correo `andric@vidareal.tv`.
Cambia las contraseñas en **Administrador → Mi cuenta** cuando quieras.

## Qué incluye ya

- **Tablero** con los mismos paneles del original.
- **Estados** (5) visibles en el menú **Equipos**: Disponible, Asignado,
  Mantenimiento, Obsoleto y Baja/Donado. Cada estado usa su color propio
  (azul, verde, naranja, rojo y morado) en el menú, la lista de equipos,
  la ficha del equipo, el listado de estados y el gráfico del tablero.
  Al asignar un equipo a una persona, el estado pasa automáticamente a **Asignado**;
  al devolverlo, el formulario sugiere **Disponible**.
- **Grupo** Superadmins con los usuarios `admin` y `andric`.
- **Datos de ejemplo** coherentes para probar todos los módulos:
  - 5 usuarios de personal (ver abajo).
  - 10 equipos activos y 1 equipo en la papelera, con ejemplos en los cinco estados:
    3 en *Disponible*, 3 en *Asignado*, 2 en *Mantenimiento*, 1 en *Obsoleto*
    y 1 en *Baja/Donado*. Además, 1 en *Requerible*, 1 en *Auditoría pendiente*
    y 1 en *Auditoría retrasada*. Las pestañas generales de Snipe-IT
    (*Instalados*, *Disponibles*, *Pendiente*, *Archivado*, etc.) siguen funcionando.
  - 5 modelos, 5 licencias con puestos asignados, 5 accesorios, 5 consumibles,
    5 componentes, 7 mantenimientos (5 históricos y 2 en curso) y 3 kits.
  - 3 actas de entrega firmadas digitalmente, con DPI y PDF descargable.
  - **Código QR y etiqueta imprimible en cada equipo**, con el formato
    QR + T (etiqueta), S (serie) y M (modelo), listo para escanear.
  - Catálogos: 3 empresas, 5 localizaciones, 5 departamentos, 6 fabricantes,
    5 proveedores, 5 depreciaciones y 9 categorías.

Todo lo demás (menús, formularios, validaciones, reportes, exportación CSV,
importación, etiquetas, API REST) es exactamente el código original de Snipe-IT.

## Usuarios de ejemplo

Además de `andric` y `admin`, puedes entrar con cualquiera de estos usuarios
(contraseña **`VidaReal2026!`** para todos):

| Usuario | Nombre | Puesto |
|---|---|---|
| `mlopez` | María López | Coordinadora de Medios |
| `cmendez` | Carlos Méndez | Técnico de Sistemas |
| `agarcia` | Ana García | Diseñadora Gráfica |
| `jramirez` | José Ramírez | Productor Audiovisual |
| `lfernandez` | Luisa Fernández | Administradora |

Si quieres volver a generar los datos de ejemplo (por ejemplo, después de
borrarlos), ejecuta:

```powershell
C:\xampp\php\php.exe C:\Users\PC-vidareal\Documents\SnipeIT\crear-datos-ejemplo.php
```

El script es seguro de volver a ejecutar: reutiliza lo que ya exista.

## Actas de entrega con DPI y firma digital

Al asignar un equipo a una persona desde **Equipos → Asignar a un usuario**,
el formulario muestra una sección adicional llamada **Acta de entrega**:

1. Escribe el **nombre completo** de quien recibe (se rellena solo al elegir el usuario).
2. Escribe el **puesto** del colaborador (se rellena solo con el puesto del usuario).
3. Escribe el **DPI** (13 dígitos).
4. Firma dentro del recuadro con el mouse, el dedo o un lápiz digital.
5. Presiona **Asignar a un usuario**.

El sistema guarda la asignación y genera un **PDF** con el mismo formato del
documento oficial:

- Fecha, departamento y **puesto** del colaborador.
- Nombre, DPI, equipo, modelo y número de serie.
- Observaciones de la entrega.
- Espacio de firma de quien recibe y nombre.
- Cláusula de responsabilidad.
- Firma digital, nombre completo y DPI.

El PDF se puede descargar inmediatamente después de asignar, desde el botón
**Descargar acta en PDF**, desde la ficha del equipo, o desde el menú
**Equipos → Actas de entrega**.

La firma funciona también en **teléfonos y tablets**: el recuadro acepta
touch y la pantalla se adapta al ancho del dispositivo.

## Códigos QR y etiquetas

Cada equipo tiene su **código QR** en la ficha y puede imprimirse en una
etiqueta con el mismo formato del sistema original:

- QR a la izquierda.
- **T:** etiqueta del activo (por ejemplo, `VR-0001`).
- **S:** número de serie.
- **M:** modelo y número de modelo.
- Borde negro y texto en una sola columna.

Para verlo o imprimirlo:

1. Abre la ficha del equipo.
2. En la columna derecha verás el QR y el botón **Imprimir etiqueta**.
3. También puedes imprimir varias etiquetas desde **Equipos → seleccionar →
   Acciones en masa → Etiquetas**.

Al escanear el QR con el teléfono se abre directamente la ficha del equipo.
Si aún no has iniciado sesión, primero te pide entrar y después te lleva a esa
ficha.

> El QR usa la dirección de la red local (por ejemplo
> `http://192.168.7.86:8000/hardware/5`). El lanzador actualiza esa dirección
> automáticamente si cambia la IP del equipo y borra los QR viejos para que se
> generen de nuevo.

## Dónde está todo

```
C:\Users\PC-vidareal\Documents\SnipeIT\
  app\                  Código de Snipe-IT 6.0.12
  app\.env              Configuración (base de datos, idioma, URL)
  app\storage\          Archivos subidos y registros (logs)
  iniciar-snipeit.bat   Arranca MariaDB + Snipe-IT
  detener-snipeit.bat   Apaga Snipe-IT
  permitir-firewall.bat Abre el puerto 8000 para el teléfono
  crear-datos-ejemplo.php  Vuelve a crear los datos de ejemplo
  servidor.log          Salida del servidor local
```

La base de datos vive en **MariaDB de XAMPP** (`C:\xampp\mysql\data\snipeit`).

## Copia de seguridad

Con el sistema detenido, respalda la base así:

```powershell
C:\xampp\mysql\bin\mysqldump.exe -u root snipeit > "C:\Users\PC-vidareal\Documents\SnipeIT\respaldo-snipeit.sql"
```

Para restaurarla (sobre una base vacía):

```powershell
C:\xampp\mysql\bin\mysql.exe -u root snipeit < "C:\Users\PC-vidareal\Documents\SnipeIT\respaldo-snipeit.sql"
```

También puedes copiar la carpeta `app\storage\app` (archivos y fotos adjuntas).

Desde **Administrador → Copias de seguridad** puedes generar, descargar y
restaurar respaldos `.zip` sin detener el sistema. Para que esto funcione en
Windows se añadieron dos ajustes mínimos al código original (no cambian nada
visible): se pasa el entorno de Windows a los procesos hijos y se reconoce
`mysql.exe` al restaurar.

## Configuración

- **Nombre del sitio, logo, colores:** Administrador → Personalización (Branding).
- **Idioma, moneda, formato de fecha, filas por página:** Administrador → Configuración general.
- **Correo:** en `.env`, hoy está en `MAIL_DRIVER=log` (no envía correos; los escribe en el log).
  Para correo real, cambia `MAIL_DRIVER=smtp` y pon los datos del servidor.

## Notas técnicas

- PHP 8.2 (XAMPP) + MariaDB 10.4. La librería de fechas se actualizó para PHP 8.2.
- El servidor local se levanta con `php artisan serve` en el puerto **8000**,
  escuchando en toda la red local para que los QR funcionen desde el teléfono.
- Si necesitas otro puerto: `php artisan serve --port=8080`.
- `APP_URL` y `QR_BASE_URL` en `.env` se ajustan solos a la IP local al iniciar
  con `iniciar-snipeit.bat`.
- Uso local: la base escucha solo en `127.0.0.1` y el usuario `root` no tiene contraseña.
  No expongas este equipo a internet sin cambiar eso.
- Probado de punta a punta: usuarios, equipos (alta, clonado, auditoría,
  borrado/restauración, acciones en masa), licencias, accesorios, consumibles,
  componentes, mantenimientos, kits, campos personalizados, importación CSV,
  etiquetas, informes, exportaciones, API REST, copias de seguridad y
  **actas de entrega con DPI, firma digital y PDF**.
- La ruta `/hardware/scan` devuelve error 500 también en el sistema original:
  es un fallo de Snipe-IT 6.0.12, no de esta copia.
