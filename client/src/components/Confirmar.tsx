import { useEffect } from 'react'

type Props = {
  abierto: boolean
  titulo: string
  mensaje: string
  textoConfirmar?: string
  ocupado?: boolean
  onCancelar: () => void
  onConfirmar: () => void
}

/** Ventana breve para confirmar acciones que no se pueden deshacer. */
export default function Confirmar({
  abierto,
  titulo,
  mensaje,
  textoConfirmar = 'Sí, eliminar',
  ocupado = false,
  onCancelar,
  onConfirmar,
}: Props) {
  useEffect(() => {
    if (!abierto) return
    function alPresionar(e: KeyboardEvent) {
      if (e.key === 'Escape') onCancelar()
    }
    window.addEventListener('keydown', alPresionar)
    return () => window.removeEventListener('keydown', alPresionar)
  }, [abierto, onCancelar])

  if (!abierto) return null

  return (
    <div className="modal-fondo" onClick={onCancelar}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirmar-titulo"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="confirmar-titulo">{titulo}</h3>
        <p>{mensaje}</p>
        <div className="modal-acciones">
          <button type="button" className="btn btn-ghost" onClick={onCancelar} autoFocus>
            Cancelar
          </button>
          <button
            type="button"
            className="btn btn-peligro"
            onClick={onConfirmar}
            disabled={ocupado}
          >
            {ocupado ? 'Eliminando…' : textoConfirmar}
          </button>
        </div>
      </div>
    </div>
  )
}
