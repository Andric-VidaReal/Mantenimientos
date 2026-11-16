import { labelEstado } from '../constants'

export default function EstadoBadge({ estado }: { estado?: string | null }) {
  return (
    <span className={`badge badge-${estado ?? 'DESCONOCIDO'}`}>{labelEstado(estado)}</span>
  )
}
