export type Estado =
  | 'RECIBIDO'
  | 'DIAGNOSTICO'
  | 'ESPERANDO_APROBACION'
  | 'EN_REPARACION'
  | 'ESPERANDO_REPUESTO'
  | 'EN_TERCERO'
  | 'LISTO'
  | 'ENTREGADO'
  | 'NO_REPARABLE'

export interface Cliente {
  id: number
  nombre: string
  telefono?: string | null
  email?: string | null
  notas?: string | null
}

export interface Equipo {
  id: number
  numeroSerie: string
  marca: string
  modelo: string
  tipo: string
  notas?: string | null
  clienteId?: number | null
  cliente?: Cliente | null
  createdAt: string
  _count?: { tickets: number }
  tickets?: any[]
}

export interface Repuesto {
  id: number
  descripcion: string
  cantidad: number
  costoUnitario: number
}

export interface Evento {
  id: number
  tipo: string
  estado?: Estado | null
  nota?: string | null
  usuario?: string | null
  createdAt: string
}

export interface ChecklistItem {
  item: string
  antes?: string
  despues?: string
}

export interface ChecklistEstado {
  item: string
  estado?: string
}

export interface Traslado {
  id: number
  ticketId: number
  terceroId?: number | null
  tercero?: { id: number; nombre: string } | null
  nombreTercero: string
  contacto?: string | null
  telefono?: string | null
  motivo: string
  medioEnvio: string
  guia?: string | null
  responsableEnvio?: string | null
  receptor?: string | null
  costoEnvio: number
  fechaSalida: string
  fechaEstimadaRetorno?: string | null
  fechaRetorno?: string | null
  checklistSalida: ChecklistEstado[]
  checklistRetorno: ChecklistEstado[]
  recibidoPor?: string | null
  notas?: string | null
  notasRetorno?: string | null
  createdAt: string
  updatedAt: string
}

export interface Ticket {
  id: number
  numero: string
  equipoId: number
  equipo: Equipo
  clienteId?: number | null
  cliente?: Cliente | null
  estado: Estado
  prioridad: string
  problemaReportado: string
  diagnostico?: string | null
  tipoFalla?: string | null
  solucion?: string | null
  accesorios: string[]
  checklist: ChecklistItem[]
  costoManoObra: number
  costoDiagnostico: number
  totalRepuestos: number
  total: number
  garantiaDias: number
  tecnico?: string | null
  fechaIngreso: string
  fechaPromesa?: string | null
  fechaEntrega?: string | null
  createdAt: string
  updatedAt: string
  eventos?: Evento[]
  repuestos?: Repuesto[]
  traslados: Traslado[]
}
