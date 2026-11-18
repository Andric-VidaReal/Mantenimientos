import { useRef } from 'react'
import { diasDesde } from '../api'

type Props = {
  fecha: string
  fechaRevision?: string | null
  fechaCierre?: string | null
  resultado: string
  enviado: boolean
  fuera: boolean
  fechaEnvio?: string | null
  fechaRetorno?: string | null
  puedeEnviar?: boolean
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
  fechaRevision,
  fechaCierre,
  resultado,
  enviado,
  fuera,
  fechaEnvio,
  fechaRetorno,
  puedeEnviar = true,
  onRevision,
  onEnviar,
  onResultado,
}: Props) {
  const chipsRef = useRef<HTMLDivElement>(null)
  const cerrado = resultado !== 'EN_PROCESO'
  const sinSolucion = resultado === 'SIN_SOLUCION'
  const revisado = Boolean(fechaRevision) || enviado || cerrado
  const diasFuera = fuera ? diasDesde(fechaEnvio) : 0

  function irAResultado() {
    chipsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  return (
    <div className="progreso">
      <p className="progreso-hint">
        Haz clic en un paso para marcar el avance. El envío a externo es opcional.
      </p>

      <ol className="progreso-linea progreso-cuatro">
        <li className="paso hecho">
          <span className="paso-boton paso-estatico">
            <span className="paso-punto">✓</span>
            <span className="paso-label">Recibido</span>
            <span className="paso-fecha">{corta(fecha)}</span>
          </span>
          <span className="paso-linea hecho" />
        </li>

        <li className={`paso ${revisado ? 'hecho' : 'actual'}`}>
          <button type="button" className="paso-boton" onClick={onRevision}>
            <span className="paso-punto">{revisado ? '✓' : '2'}</span>
            <span className="paso-label">En revisión</span>
            <span className="paso-fecha">
              {revisado ? corta(fechaRevision) || 'marcada' : 'clic para marcar'}
            </span>
          </button>
          <span className={`paso-linea ${enviado || cerrado ? 'hecho' : ''}`} />
        </li>

        <li className={`paso ${enviado ? (fuera ? 'actual rama' : 'hecho') : 'pendiente'}`}>
          <button
            type="button"
            className="paso-boton"
            onClick={onEnviar}
            disabled={!puedeEnviar}
            title={puedeEnviar ? 'Enviar a externo' : 'Primero termina el mantenimiento'}
          >
            <span className="paso-punto">{enviado ? (fuera ? '→' : '✓') : '3'}</span>
            <span className="paso-label">Enviado a externo</span>
            <span className="paso-fecha">
              {enviado ? corta(fechaEnvio) : puedeEnviar ? 'opcional' : 'al terminar'}
            </span>
          </button>
          <span className={`paso-linea ${cerrado ? 'hecho' : ''}`} />
        </li>

        <li className={`paso ${cerrado ? (sinSolucion ? 'hecho malo' : 'hecho') : 'pendiente'}`}>
          <button type="button" className="paso-boton" onClick={irAResultado}>
            <span className="paso-punto">{cerrado ? (sinSolucion ? '×' : '✓') : '4'}</span>
            <span className="paso-label">Resultado</span>
            <span className="paso-fecha">
              {cerrado ? corta(fechaCierre) || 'cerrado' : 'pendiente'}
            </span>
          </button>
        </li>
      </ol>

      {fuera && (
        <p className="progreso-aviso">
          El equipo está fuera del taller
          {diasFuera > 0 ? ` desde hace ${diasFuera} día${diasFuera === 1 ? '' : 's'}` : ''}.
        </p>
      )}

      {enviado && !fuera && (
        <p className="progreso-nota">
          Enviado a {fechaRetorno ? 'externo y devuelto' : 'externo'}
          {fechaRetorno ? ` el ${corta(fechaRetorno)}` : ''}.
        </p>
      )}

      <div className="progreso-alternos" ref={chipsRef}>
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
        {cerrado && (
          <button type="button" className="chip chip-reabrir" onClick={() => onResultado('EN_PROCESO')}>
            Reabrir
          </button>
        )}
      </div>
    </div>
  )
}
