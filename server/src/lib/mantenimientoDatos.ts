import { num, parseDate } from './helpers.js'
import { RESULTADOS } from './resultados.js'

/** Normaliza los campos editables de un mantenimiento. */
export function datosMantenimiento(b: any) {
  const data: any = {}

  for (const field of [
    'trabajoRealizado',
    'pendiente',
    'solucion',
    'enviadoA',
    'condicionAntes',
    'condicionDespues',
    'notas',
  ]) {
    if (b[field] !== undefined) data[field] = b[field] === '' ? null : String(b[field])
  }

  const fecha = parseDate(b.fecha)
  if (fecha) data.fecha = fecha
  for (const field of ['fechaEnvio', 'fechaRetorno']) {
    if (b[field] !== undefined) data[field] = parseDate(b[field])
  }

  for (const field of ['costoManoObra', 'costoRepuestos', 'costoEnvio']) {
    if (b[field] !== undefined) data[field] = Math.max(0, num(b[field]))
  }

  if (b.resultado !== undefined && (RESULTADOS as readonly string[]).includes(b.resultado)) {
    data.resultado = b.resultado
  }

  return data
}
