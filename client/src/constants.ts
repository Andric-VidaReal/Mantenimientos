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
