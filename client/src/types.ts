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
  enviadoA?: string | null
  fechaEnvio?: string | null
  fechaRetorno?: string | null
  condicionAntes?: string | null
  condicionDespues?: string | null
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
