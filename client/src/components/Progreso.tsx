import { labelEstado } from '../constants'

const PASOS = [
  { estado: 'RECIBIDO', label: 'Recibido' },
  { estado: 'DIAGNOSTICO', label: 'Diagnóstico' },
  { estado: 'ESPERANDO_APROBACION', label: 'Aprobación' },
  { estado: 'EN_REPARACION', label: 'Reparación' },
  { estado: 'LISTO', label: 'Listo' },
  { estado: 'ENTREGADO', label: 'Entregado' },
]

const RAMAS = ['ESPERANDO_REPUESTO', 'EN_TERCERO', 'NO_REPARABLE']

const INDICE: Record<string, number> = {
  RECIBIDO: 0,
  DIAGNOSTICO: 1,
  ESPERANDO_APROBACION: 2,
  EN_REPARACION: 3,
  ESPERANDO_REPUESTO: 3,
  EN_TERCERO: 3,
  NO_REPARABLE: 1,
  LISTO: 4,
  ENTREGADO: 5,
}

const ALTERNOS = [
  { estado: 'ESPERANDO_REPUESTO', label: 'Esperando repuesto' },
  { estado: 'EN_TERCERO', label: 'En tercero' },
  { estado: 'NO_REPARABLE', label: 'No reparable' },
]

type Props = {
  estado: string
  eventos?: { estado?: string | null; createdAt: string }[]
  onSelect: (estado: string) => void
}

export default function Progreso({ estado, eventos, onSelect }: Props) {
  const indice = INDICE[estado] ?? 0
  const esRama = RAMAS.includes(estado)

  function fechaDe(paso: string) {
    const evento = (eventos ?? []).find((ev) => ev.estado === paso)
    if (!evento) return ''
    return new Date(evento.createdAt).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })
  }

  return (
    <div className="progreso">
      <p className="progreso-hint">Haz clic en un paso para marcar el avance del ticket.</p>
      <ol className="progreso-linea">
        {PASOS.map((paso, i) => {
          const hecho = i < indice || (i === indice && estado === 'ENTREGADO')
          const actual = i === indice && estado !== 'ENTREGADO'
          const fecha = fechaDe(paso.estado)

          return (
            <li
              key={paso.estado}
              className={`paso ${hecho ? 'hecho' : ''} ${actual ? 'actual' : ''} ${
                actual && esRama ? 'rama' : ''
              }`}
            >
              <button
                type="button"
                className="paso-boton"
                onClick={() => onSelect(paso.estado)}
                disabled={actual && !esRama}
                title={`Marcar como ${paso.label}`}
              >
                <span className="paso-punto">{hecho ? '✓' : i + 1}</span>
                <span className="paso-label">{paso.label}</span>
                {fecha && <span className="paso-fecha">{fecha}</span>}
              </button>
              {i < PASOS.length - 1 && <span className={`paso-linea ${i < indice ? 'hecho' : ''}`} />}
            </li>
          )
        })}
      </ol>

      {esRama && (
        <p className="progreso-aviso">
          {estado === 'NO_REPARABLE'
            ? 'Equipo marcado como no reparable.'
            : `En pausa: ${labelEstado(estado)}.`}
        </p>
      )}

      <div className="progreso-alternos">
        <span className="muted small">Marcar:</span>
        {ALTERNOS.map((a) => (
          <button
            key={a.estado}
            type="button"
            className={`chip ${estado === a.estado ? 'chip-active' : ''}`}
            onClick={() => onSelect(a.estado)}
          >
            {a.label}
          </button>
        ))}
      </div>
    </div>
  )
}
