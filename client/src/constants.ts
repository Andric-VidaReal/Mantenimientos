export const ESTADOS_UI: { value: string; label: string }[] = [
  { value: 'RECIBIDO', label: 'Recibido' },
  { value: 'DIAGNOSTICO', label: 'En diagnóstico' },
  { value: 'ESPERANDO_APROBACION', label: 'Esperando aprobación' },
  { value: 'EN_REPARACION', label: 'En reparación' },
  { value: 'ESPERANDO_REPUESTO', label: 'Esperando repuesto' },
  { value: 'EN_TERCERO', label: 'En tercero' },
  { value: 'LISTO', label: 'Listo para entregar' },
  { value: 'ENTREGADO', label: 'Entregado' },
  { value: 'NO_REPARABLE', label: 'No reparable' },
]

export function labelEstado(estado?: string | null) {
  return ESTADOS_UI.find((e) => e.value === estado)?.label ?? estado ?? '—'
}

export const PRIORIDADES = ['BAJA', 'NORMAL', 'ALTA', 'URGENTE']

export const ACCESORIOS = [
  'Cargador',
  'Funda',
  'Batería extra',
  'SIM',
  'Tarjeta SD',
  'Base refrigerante',
  'Caja',
]

export const CHECKLIST_BASE = [
  'Pantalla',
  'Teclado',
  'Bisagras',
  'Carcasa',
  'Puertos / conectores',
  'Enciende',
]

export const OPCIONES_CHECKLIST = ['Bueno', 'Regular', 'Malo', 'No aplica']

export const TIPOS_EQUIPO = ['Laptop', 'Desktop', 'Impresora', 'Monitor', 'Tablet', 'Servidor', 'Otro']

export const TIPOS_FALLA = [
  'Energía',
  'Pantalla',
  'Rendimiento',
  'Sobrecalentamiento',
  'Batería',
  'Teclado / entrada',
  'Impresión',
  'Arranque',
  'Líquido',
  'Software',
  'Otro',
]

export const MOTIVOS_TRASLADO = [
  'Reparación externa',
  'Reparación de placa / microsoldadura',
  'Diagnóstico especializado',
  'Cambio de repuesto',
  'Calibración / prueba de equipos',
  'Otro',
]

export const MEDIOS_ENVIO = [
  'En persona',
  'Mensajería',
  'Courier',
  'Transporte propio',
  'Otro',
]
