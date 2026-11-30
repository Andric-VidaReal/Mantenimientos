import { Link, useSearchParams } from 'react-router-dom'
import { useApi } from '../hooks'
import { diasDesde, fecha } from '../api'
import ResultadoBadge from '../components/ResultadoBadge'

const FILTROS = [
  { value: 'fuera', label: 'Fuera del taller' },
  { value: 'retornados', label: 'Retornados' },
  { value: 'todos', label: 'Todos' },
]

const VALIDOS = FILTROS.map((f) => f.value)

function diasEntre(desde?: string | null, hasta?: string | null) {
  if (!desde || !hasta) return null
  return Math.max(
    0,
    Math.round((new Date(hasta).getTime() - new Date(desde).getTime()) / 86400000),
  )
}

export default function Externos() {
  const [params, setParams] = useSearchParams()
  const pedido = params.get('estado') ?? 'todos'
  const estado = VALIDOS.includes(pedido) ? pedido : 'todos'

  const { data, loading, error } = useApi<any>(`/mantenimientos/externos?estado=${estado}`)
  const totales = data?.totales ?? { todos: 0, fuera: 0, retornados: 0 }
  const items: any[] = data?.items ?? []

  function contar(valor: string) {
    if (valor === 'fuera') return totales.fuera
    if (valor === 'retornados') return totales.retornados
    return totales.todos
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Externos</h1>
          <p className="sub">
            Equipos que salieron a un taller o laboratorio externo, y cómo regresaron.
          </p>
        </div>
        <Link to="/equipos" className="btn btn-ghost">
          Ver equipos
        </Link>
      </div>

      <div className="filtros">
        {FILTROS.map((f) => (
          <button
            key={f.value}
            type="button"
            className={`chip ${estado === f.value ? 'chip-active' : ''}`}
            onClick={() => setParams({ estado: f.value })}
          >
            {f.label}
            {data ? <span className="chip-count">{contar(f.value)}</span> : null}
          </button>
        ))}
      </div>

      {error && <div className="alert">{error}</div>}

      <section className="panel">
        {loading && !data ? (
          <div className="empty">Cargando envíos externos…</div>
        ) : !items.length ? (
          <div className="empty">
            {estado === 'fuera'
              ? 'Ahora mismo no hay equipos fuera del taller.'
              : estado === 'retornados'
                ? 'Todavía no hay equipos que hayan regresado de un externo.'
                : 'Todavía no se ha enviado ningún equipo a un externo. Se marca desde el mantenimiento.'}
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Equipo</th>
                  <th>Destino</th>
                  <th>Motivo</th>
                  <th>Enviado</th>
                  <th>Regreso</th>
                  <th className="right">Días</th>
                  <th>Estado</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((m) => {
                  const fuera = m.resultado === 'EN_PROCESO' && m.fechaEnvio && !m.fechaRetorno
                  const dias = fuera
                    ? diasDesde(m.fechaEnvio)
                    : diasEntre(m.fechaEnvio, m.fechaRetorno)

                  return (
                    <tr key={m.id}>
                      <td>
                        <Link to={`/equipos/${m.equipoId}`} className="link-strong mono">
                          {m.equipo?.numeroSerie}
                        </Link>
                        <div className="muted small">
                          {[m.equipo?.tipo, m.equipo?.marca, m.equipo?.modelo]
                            .filter(Boolean)
                            .join(' · ')}
                        </div>
                      </td>
                      <td>
                        <span className="strong">{m.enviadoA || '—'}</span>
                        {(m.medioEnvio || m.guia) && (
                          <div className="muted small">
                            {[m.medioEnvio, m.guia ? `Guía ${m.guia}` : null]
                              .filter(Boolean)
                              .join(' · ')}
                          </div>
                        )}
                      </td>
                      <td>
                        <span className="muted">{m.motivoEnvio || '—'}</span>
                      </td>
                      <td>{fecha(m.fechaEnvio)}</td>
                      <td>
                        {m.fechaRetorno ? (
                          <span>{fecha(m.fechaRetorno)}</span>
                        ) : fuera ? (
                          <span className="muted">
                            {m.fechaEstimadaRetorno
                              ? `Est. ${fecha(m.fechaEstimadaRetorno)}`
                              : 'Pendiente'}
                          </span>
                        ) : (
                          <span className="muted">—</span>
                        )}
                      </td>
                      <td className="right">
                        {dias === null ? '—' : `${dias} d`}
                      </td>
                      <td>
                        <span className="row-tight">
                          {fuera && <span className="badge badge-FUERA">Fuera</span>}
                          {m.fechaRetorno && <span className="badge badge-RETORNO">Devuelto</span>}
                          <ResultadoBadge resultado={m.resultado} />
                        </span>
                      </td>
                      <td className="right">
                        <Link to={`/mantenimientos/${m.id}`} className="btn btn-ghost btn-sm">
                          Abrir
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="hint">
        {items.length} envío(s) mostrado(s). Para enviar un equipo, abre su mantenimiento y usa el
        paso “Enviado a externo”.
      </p>
    </>
  )
}
