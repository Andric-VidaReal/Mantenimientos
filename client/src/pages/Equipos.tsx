import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApi } from '../hooks'
import { fecha } from '../api'
import EstadoBadge from '../components/EstadoBadge'

export default function Equipos() {
  const [texto, setTexto] = useState('')
  const [q, setQ] = useState('')
  const { data, loading, error } = useApi<any[]>(`/equipos?q=${encodeURIComponent(q)}`)

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Equipos</h1>
          <p className="sub">Todos los equipos registrados, con su historial de ingresos.</p>
        </div>
        <Link to="/tickets/nuevo" className="btn btn-primary">
          + Nuevo ticket
        </Link>
      </div>

      <div className="toolbar">
        <form
          className="search inline"
          onSubmit={(e) => {
            e.preventDefault()
            setQ(texto.trim())
          }}
        >
          <input
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Buscar por serie, marca, modelo o cliente…"
          />
          <button className="btn btn-ghost" type="submit">
            Buscar
          </button>
        </form>
      </div>

      {error && <div className="alert">{error}</div>}

      <section className="panel">
        {loading && !data ? (
          <div className="empty">Cargando equipos…</div>
        ) : !data?.length ? (
          <div className="empty">No hay equipos registrados.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Número de serie</th>
                  <th>Equipo</th>
                  <th>Cliente</th>
                  <th className="right">Ingresos</th>
                  <th>Último ticket</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {data.map((e) => (
                  <tr key={e.id}>
                    <td>
                      <Link className="link-strong mono" to={`/tickets?q=${encodeURIComponent(e.numeroSerie)}`}>
                        {e.numeroSerie}
                      </Link>
                    </td>
                    <td>
                      <div className="strong">
                        {e.marca} {e.modelo}
                      </div>
                      <div className="muted small">{e.tipo}</div>
                    </td>
                    <td>{e.cliente?.nombre ?? <span className="muted">Sin cliente</span>}</td>
                    <td className="right">{e._count?.tickets ?? 0}</td>
                    <td>{e.tickets?.[0]?.numero ?? '—'}</td>
                    <td>{e.tickets?.[0] ? <EstadoBadge estado={e.tickets[0].estado} /> : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <p className="hint">
        {data?.length ?? 0} equipo(s) listado(s). Haz clic en un número de serie para ver todos sus tickets.
      </p>
      <p className="hint">Última actualización: {fecha(new Date())}</p>
    </>
  )
}
