import { num, parseDate } from './helpers.js'
import { RESULTADOS } from './resultados.js'

/** Normaliza los campos editables de un mantenimiento. */
export function datosMantenimiento(b: any) {
  const data: any = {}

  for (const field of [
    'trabajoRealizado',
    'pendiente',
    'solucion',
    'estadoAntes',
    'estadoDespues',
    'enviadoA',
    'motivoEnvio',
    'medioEnvio',
    'guia',
    'responsableEnvio',
    'receptor',
    'recibidoPor',
    'condicionAntes',
    'condicionDespues',
    'notasEnvio',
    'notasRetorno',
    'notas',
    'titulo',
  ]) {
    if (b[field] !== undefined) {
      data[field] = b[field] === '' || b[field] === null ? null : String(b[field])
    }
  }

  if (b.tipoMantenimiento !== undefined) {
    const tipos = [
      'MANTENIMIENTO',
      'REPARACION',
      'MEJORA',
      'PRUEBA_PAT',
      'CALIBRACION',
      'SOPORTE_SOFTWARE',
      'SOPORTE_HARDWARE',
      'CAMBIO_CONFIG',
    ]
    const tipo = String(b.tipoMantenimiento)
    if (tipos.includes(tipo)) data.tipoMantenimiento = tipo
  }

  if (b.proveedorId !== undefined) {
    data.proveedorId =
      b.proveedorId === '' || b.proveedorId === null ? null : Number(b.proveedorId)
  }

  if (b.garantia !== undefined) data.garantia = Boolean(b.garantia)

  // Los checklists se guardan como JSON.
  for (const field of ['tareas', 'checklistAntes', 'checklistDespues']) {
    if (b[field] !== undefined) {
      data[field] =
        b[field] === null || b[field] === '' ? null : JSON.stringify(b[field])
    }
  }

  const fecha = parseDate(b.fecha)
  if (fecha) data.fecha = fecha
  for (const field of ['fechaEnvio', 'fechaEstimadaRetorno', 'fechaRetorno', 'fechaTerminacion']) {
    if (b[field] !== undefined) data[field] = parseDate(b[field])
  }

  for (const field of ['costoManoObra', 'costoRepuestos', 'costoEnvio']) {
    if (b[field] !== undefined) data[field] = Math.max(0, num(b[field]))
  }

  if (b.resultado !== undefined && (RESULTADOS as readonly string[]).includes(b.resultado)) {
    data.resultado = b.resultado
  }

  for (const field of ['mantenimientoListo', 'envioOmitido']) {
    if (b[field] !== undefined) data[field] = Boolean(b[field])
  }

  return data
}
