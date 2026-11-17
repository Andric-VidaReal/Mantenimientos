type Props = {
  fecha: string
  resultado: string
  enviado: boolean
  fuera: boolean
  fechaEnvio?: string | null
  onRevision: () => void
  onEnviar: () => void
  onResultado: (resultado: string) => void
}

const corta = (value?: string | null) => {
  if (!value) return ''
  return new Date(value).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })
}

export default function Progreso({
  fecha,
  resultado,
  enviado,
  fuera,
  fechaEnvio,
  onRevision,
  onEnviar,
  onResultado,
}: Props) {
  const cerrado = resultado !== 'EN_PROCESO'

  return (
    <div className="progreso">
      <p className="progreso-hint">Haz clic en un paso para marcar el avance.</p>

      <ol className="progreso-linea progreso-dos">
        <li className={`paso ${enviado || cerrado ? 'hecho' : 'actual'}`}>
          <button type="button" className="paso-boton" onClick={onRevision}>
            <span className="paso-punto">{enviado || cerrado ? '✓' : '1'}</span>
            <span className="paso-label">En revisión</span>
            <span className="paso-fecha">{corta(fecha)}</span>
          </button>
          <span className={`paso-linea ${enviado ? 'hecho' : ''}`} />
        </li>

        <li className={`paso ${enviado ? (fuera ? 'actual rama' : 'hecho') : ''}`}>
          <button type="button" className="paso-boton" onClick={onEnviar}>
            <span className="paso-punto">{enviado ? (fuera ? '→' : '✓') : '2'}</span>
            <span className="paso-label">Enviado a externo</span>
            <span className="paso-fecha">
              {enviado ? corta(fechaEnvio) : 'opcional'}
            </span>
          </button>
        </li>
      </ol>

      {fuera && <p className="progreso-aviso">El equipo está fuera del taller.</p>}

      <div className="progreso-alternos">
        <span className="muted small">Resultado:</span>
        <button
          type="button"
          className={`chip ${resultado === 'RESUELTO' ? 'chip-active' : ''}`}
          onClick={() => onResultado('RESUELTO')}
        >
          Resuelto
        </button>
        <button
          type="button"
          className={`chip ${resultado === 'SIN_SOLUCION' ? 'chip-bad' : ''}`}
          onClick={() => onResultado('SIN_SOLUCION')}
        >
          Sin solución
        </button>
      </div>
    </div>
  )
}
