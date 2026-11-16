export function parseDate(value: unknown): Date | null {
  if (!value) return null
  const date = new Date(String(value))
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

export function serializeTraslado(traslado: any) {
  return {
    ...traslado,
    checklistSalida: jsonParse<unknown[]>(traslado.checklistSalida, []),
    checklistRetorno: jsonParse<unknown[]>(traslado.checklistRetorno, []),
  }
}

export function serializeTicket(ticket: any) {
  const repuestos = ticket.repuestos ?? []
  const totalRepuestos = repuestos.reduce(
    (sum: number, r: any) => sum + r.cantidad * r.costoUnitario,
    0,
  )
  return {
    ...ticket,
    accesorios: jsonParse<string[]>(ticket.accesorios, []),
    checklist: jsonParse<unknown[]>(ticket.checklist, []),
    traslados: (ticket.traslados ?? []).map(serializeTraslado),
    totalRepuestos,
    total: (ticket.costoManoObra ?? 0) + (ticket.costoDiagnostico ?? 0) + totalRepuestos,
  }
}
