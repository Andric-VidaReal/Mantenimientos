export function parseDate(value: unknown): Date | null {
  if (!value) return null
  const texto = String(value)

  // Las fechas sin hora (YYYY-MM-DD) se guardan al mediodía local para que no
  // cambien de día al mostrarlas según la zona horaria.
  const soloFecha = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto)
  if (soloFecha) {
    return new Date(Number(soloFecha[1]), Number(soloFecha[2]) - 1, Number(soloFecha[3]), 12)
  }

  const date = new Date(texto)
  return Number.isNaN(date.getTime()) ? null : date
}

export function num(value: unknown): number {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

export function jsonParse<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback
  try {
    return JSON.parse(value) as T
  } catch {
    return fallback
  }
}

export function serializeMantenimiento(mantenimiento: any) {
  const total =
    (mantenimiento.costoManoObra ?? 0) +
    (mantenimiento.costoRepuestos ?? 0) +
    (mantenimiento.costoEnvio ?? 0)
  return {
    ...mantenimiento,
    tareas: jsonParse<string[]>(mantenimiento.tareas, []),
    checklistAntes: jsonParse<Record<string, string>>(mantenimiento.checklistAntes, {}),
    checklistDespues: jsonParse<Record<string, string>>(mantenimiento.checklistDespues, {}),
    total,
  }
}
