/** Resultado de un mantenimiento. */
export const RESULTADOS = ['EN_PROCESO', 'RESUELTO', 'SIN_SOLUCION'] as const

export type Resultado = (typeof RESULTADOS)[number]

export const RESULTADO_LABEL: Record<Resultado, string> = {
  EN_PROCESO: 'En revisión',
  RESUELTO: 'Resuelto',
  SIN_SOLUCION: 'Sin solución',
}
