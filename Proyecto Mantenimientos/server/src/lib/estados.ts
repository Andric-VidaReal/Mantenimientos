export const ESTADOS = [
  'RECIBIDO',
  'DIAGNOSTICO',
  'ESPERANDO_APROBACION',
  'EN_REPARACION',
  'ESPERANDO_REPUESTO',
  'EN_TERCERO',
  'LISTO',
  'ENTREGADO',
  'NO_REPARABLE',
] as const

export type Estado = (typeof ESTADOS)[number]

export const ESTADO_LABEL: Record<Estado, string> = {
  RECIBIDO: 'Recibido',
  DIAGNOSTICO: 'En diagnóstico',
  ESPERANDO_APROBACION: 'Esperando aprobación',
  EN_REPARACION: 'En reparación',
  ESPERANDO_REPUESTO: 'Esperando repuesto',
  EN_TERCERO: 'En tercero',
  LISTO: 'Listo para entregar',
  ENTREGADO: 'Entregado',
  NO_REPARABLE: 'No reparable',
}

/** Estados que cuentan como ticket cerrado (no aparece en el trabajo activo). */
export const ESTADOS_CERRADOS: Estado[] = ['ENTREGADO']

export const PRIORIDADES = ['BAJA', 'NORMAL', 'ALTA', 'URGENTE'] as const
