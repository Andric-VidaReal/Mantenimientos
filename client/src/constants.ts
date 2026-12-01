export const TIPOS_EQUIPO = [
  'Laptop',
  'Desktop',
  'Impresora',
  'Monitor',
  'Tablet',
  'Servidor',
  'Otro',
]

export const RESULTADOS_UI: { value: string; label: string }[] = [
  { value: 'EN_PROCESO', label: 'En revisión' },
  { value: 'RESUELTO', label: 'Resuelto' },
  { value: 'SIN_SOLUCION', label: 'Sin solución' },
]

export function labelResultado(resultado?: string | null) {
  return RESULTADOS_UI.find((r) => r.value === resultado)?.label ?? 'En revisión'
}

export const MOTIVOS_ENVIO = [
  'Reparación de placa',
  'Reparación de cabezal',
  'Cambio de pantalla',
  'Recuperación de datos',
  'Servicio especializado',
  'Repuesto no disponible',
  'Otro',
]

export const MEDIOS_ENVIO = [
  'En persona',
  'Mensajería',
  'Courier',
  'Envío por paquetería',
  'Otro',
]

/** Tareas frecuentes: se marcan con un clic. */
export const TAREAS_MANTENIMIENTO = [
  'Limpieza interna',
  'Limpieza de ventilador',
  'Cambio de pasta térmica',
  'Cambio de pieza',
  'Reinstalación del sistema',
  'Actualización de drivers',
  'Revisión de batería',
  'Pruebas de funcionamiento',
]

/** Componentes que se revisan al recibir, enviar y devolver un equipo. */
export const CHECKLIST_EQUIPO = [
  'Pantalla',
  'Teclado',
  'Bisagras',
  'Carcasa',
  'Marcas / golpes',
  'Puertos',
  'Enciende',
  'Batería',
  'Cargador',
]

export const ESTADOS_CONDICION = [
  { value: 'BUENO', label: 'Bueno' },
  { value: 'REGULAR', label: 'Regular' },
  { value: 'MALO', label: 'Malo' },
]

export const OPCIONES_CONDICION = [
  { value: 'BIEN', label: 'Bien' },
  { value: 'DETALLE', label: 'Detalle' },
  { value: 'MAL', label: 'Mal' },
  { value: 'NA', label: 'N/A' },
]

/** Tipos de mantenimiento equivalentes a Snipe-IT. */
export const TIPOS_MANTENIMIENTO = [
  { value: 'MANTENIMIENTO', label: 'Mantenimiento' },
  { value: 'REPARACION', label: 'Reparación' },
  { value: 'MEJORA', label: 'Mejora' },
  { value: 'PRUEBA_PAT', label: 'Prueba PAT' },
  { value: 'CALIBRACION', label: 'Calibración' },
  { value: 'SOPORTE_SOFTWARE', label: 'Soporte de software' },
  { value: 'SOPORTE_HARDWARE', label: 'Soporte de hardware' },
  { value: 'CAMBIO_CONFIG', label: 'Cambio de configuración' },
]

export function labelTipoMantenimiento(valor?: string | null) {
  return TIPOS_MANTENIMIENTO.find((t) => t.value === valor)?.label ?? 'Mantenimiento'
}
