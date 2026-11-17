import { labelResultado } from '../constants'

export default function ResultadoBadge({ resultado }: { resultado?: string | null }) {
  return (
    <span className={`badge badge-${resultado ?? 'EN_PROCESO'}`}>{labelResultado(resultado)}</span>
  )
}
