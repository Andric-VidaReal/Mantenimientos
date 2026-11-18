export type Resultado = 'EN_PROCESO' | 'RESUELTO' | 'SIN_SOLUCION'

export interface Mantenimiento {
  id: number
  equipoId: number
  equipo?: Equipo
  fecha: string
  trabajoRealizado?: string | null
  pendiente?: string | null
  solucion?: string | null
  resultado: Resultado
  mantenimientoListo?: boolean
  envioOmitido?: boolean
  fechaRevision?: string | null
  fechaCierre?: string | null
  tareas?: string[]
  estadoAntes?: string | null
  estadoDespues?: string | null
  checklistAntes?: Record<string, string>
  checklistDespues?: Record<string, string>
  enviadoA?: string | null
  motivoEnvio?: string | null
  medioEnvio?: string | null
  guia?: string | null
  responsableEnvio?: string | null
  receptor?: string | null
  fechaEnvio?: string | null
  fechaEstimadaRetorno?: string | null
  fechaRetorno?: string | null
  recibidoPor?: string | null
  condicionAntes?: string | null
  condicionDespues?: string | null
  notasEnvio?: string | null
  notasRetorno?: string | null
  costoManoObra: number
  costoRepuestos: number
  costoEnvio: number
  total: number
  notas?: string | null
  createdAt: string
  updatedAt: string
}

export interface Equipo {
  id: number
  numeroSerie: string
  tipo: string
  marca?: string | null
  modelo?: string | null
  notas?: string | null
  createdAt: string
  updatedAt: string
  cantidad?: number
  ultimo?: Mantenimiento | null
  costoTotal?: number
  mantenimientos?: Mantenimiento[]
  totales?: { cantidad: number; costoTotal: number }
}
