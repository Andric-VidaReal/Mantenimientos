import { CHECKLIST_EQUIPO, ESTADOS_CONDICION, OPCIONES_CONDICION } from '../constants'

type Props = {
  titulo: string
  estado: string
  onEstado: (valor: string) => void
  checklist: Record<string, string>
  onItem: (item: string, valor: string) => void
  observaciones: string
  onObservaciones: (valor: string) => void
  onTodoBien: () => void
}

export default function ChecklistEquipo({
  titulo,
  estado,
  onEstado,
  checklist,
  onItem,
  observaciones,
  onObservaciones,
  onTodoBien,
}: Props) {
  const marcados = CHECKLIST_EQUIPO.filter((item) => checklist[item]).length

  return (
    <div className="check-equipo">
      <div className="check-cabecera">
        <span className="check-titulo">{titulo}</span>
        <span className="check-cuenta">
          {marcados}/{CHECKLIST_EQUIPO.length}
        </span>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onTodoBien}>
          Todo bien
        </button>
      </div>

      <div className="check-estado">
        <span className="muted small">Estado general</span>
        <div className="row-tight">
          {ESTADOS_CONDICION.map((e) => (
            <button
              key={e.value}
              type="button"
              className={`chip chip-condicion chip-condicion-${e.value} ${
                estado === e.value ? 'chip-activo' : ''
              }`}
              onClick={() => onEstado(estado === e.value ? '' : e.value)}
            >
              {e.label}
            </button>
          ))}
        </div>
      </div>

      <ul className="check-lista">
        {CHECKLIST_EQUIPO.map((item) => (
          <li className="check-fila" key={item}>
            <span className="check-nombre">{item}</span>
            <span className="check-opciones">
              {OPCIONES_CONDICION.map((op) => {
                const activo = checklist[item] === op.value
                return (
                  <button
                    key={op.value}
                    type="button"
                    className={`check-op check-op-${op.value.toLowerCase()} ${
                      activo ? 'activo' : ''
                    }`}
                    aria-pressed={activo}
                    onClick={() => onItem(item, activo ? '' : op.value)}
                  >
                    {op.label}
                  </button>
                )
              })}
            </span>
          </li>
        ))}
      </ul>

      <textarea
        rows={2}
        value={observaciones}
        onChange={(e) => onObservaciones(e.target.value)}
        placeholder="Observaciones de la condición (opcional)"
      />
    </div>
  )
}
