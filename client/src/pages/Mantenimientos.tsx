import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApi } from '../hooks'
import { fecha, money } from '../api'
import { TIPOS_MANTENIMIENTO, labelTipoMantenimiento } from '../constants'
import ResultadoBadge from '../components/ResultadoBadge'

export default function Mantenimientos() {
  const [texto, setTexto] = useState('')
  const [tipo, setTipo] = useState('')

  const consulta = useMemo(() => {
    const p = new URLSearchParams()
    if (texto.trim()) p.set('q', texto.trim())
    if (tipo) p.set('tipo', tipo)
    const s = p.toString()
    return `/mantenimientos${s ? `?${s}` : ''}`
  }, [texto, tipo])

  const { data, loading, error } = useApi<any[]>(consulta)

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Mantenimientos</h1>
          <p className="sub">
            Todos los trabajos registrados sobre los equipos, con su tipo, fechas y costo.
          </p>
        </div>
        <Link to="/equipos" className="btn btn-ghost">
          Ir a equipos
        </Link>
      </div>

      <div className="filtros">
        <div className="search inline">
          <input
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Equipo, etiqueta, título o nota…"
          />
        </div>
        <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
          <option value="">Todos los tipos</option>
          {TIPOS_MANTENIMIENTO.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
        {(texto || tipo) && (
          <button
            className="btn btn-ghost btn-sm"
            type="button"
            onClick={() => {
              setTexto('')
              setTipo('')
            }}
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {error && <div className="alert">{error}</div>}

      <section className="panel">
        {loading && !data ? (
          <div className="empty">Cargando mantenimientos…</div>
        ) : !data?.length ? (
          <div className="empty">
            {texto || tipo
              ? 'Ningún mantenimiento coincide con los filtros.'
              : 'Todavía no hay mantenimientos. Abre un equipo y usa “Registrar mantenimiento”.'}
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Equipo</th>
                  <th>Etiqueta</th>
                  <th>Localización</th>
                  <th>Tipo</th>
                  <th>Título</th>
                  <th>Inicio</th>
                  <th>Fin</th>
                  <th>Estado</th>
                  <th>Garantía</th>
                  <th className="right">Costo</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data.map((m) => (
                  <tr key={m.id}>
                    <td>
                      <Link className="link-strong" to={`/equipos/${m.equipoId}`}>
                        {[m.equipo?.marca, m.equipo?.modelo].filter(Boolean).join(' ') ||
                          m.equipo?.tipo ||
                          m.equipo?.numeroSerie}
                      </Link>
                    </td>
                    <td className="mono muted">{m.equipo?.etiqueta || m.equipo?.numeroSerie}</td>
                    <td>{m.equipo?.localizacion?.nombre ?? '—'}</td>
                    <td>{labelTipoMantenimiento(m.tipoMantenimiento)}</td>
                    <td>
                      {m.titulo || <span className="muted">—</span>}
                      {m.proveedor?.nombre && (
                        <div className="muted small">Proveedor: {m.proveedor.nombre}</div>
                      )}
                    </td>
                    <td>{fecha(m.fecha)}</td>
                    <td>{m.fechaTerminacion ? fecha(m.fechaTerminacion) : '—'}</td>
                    <td>
                      <ResultadoBadge resultado={m.resultado} />
                    </td>
                    <td>{m.garantia ? <span className="tag">Sí</span> : '—'}</td>
                    <td className="right">{money(m.total)}</td>
                    <td className="right">
                      <Link to={`/mantenimientos/${m.id}`} className="btn btn-ghost btn-sm">
                        Abrir
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="hint">{data?.length ?? 0} mantenimiento(s) listado(s).</p>
    </>
  )
}
