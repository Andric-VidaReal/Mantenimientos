export function parseDate(value: unknown): Date | null {
  if (!value) return null
  const date = new Date(String(value))
  return Number.isNaN(date.getTime()) ? null : date
}

export function num(value: unknown): number {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

export function serializeMantenimiento(mantenimiento: any) {
  const total =
    (mantenimiento.costoManoObra ?? 0) +
    (mantenimiento.costoRepuestos ?? 0) +
    (mantenimiento.costoEnvio ?? 0)
  return { ...mantenimiento, total }
}
