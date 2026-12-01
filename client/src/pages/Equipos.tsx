import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useApi } from '../hooks'
import { api, fecha, money } from '../api'
import ResultadoBadge from '../components/ResultadoBadge'

function EstadoBadge({ estado }: { estado: any }) {
  if (!estado) return <span className="muted">—</span>
  return (
    <span className="estado-badge" style={{ borderColor: `${estado.color}55`, background: `${estado.color}14` }}>
      <span className="punto-color" style={{ background: estado.color }} />
      {estado.nombre}
    </span>
  )
}

export default function Equipos() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''

  const [texto, setTexto] = useState(q)
  const [estadoId, setEstadoId] = useState('')
  const [categoriaId, setCategoriaId] = useState('')
  const [localizacionId, setLocalizacionId] = useState('')

  const [estados, setEstados] = useState<any[]>([])
  const [categorias, setCategorias] = useState<any[]>([])
  const [localizaciones, setLocalizaciones] = useState<any[]>([])

  useEffect(() => {
    setTexto(q)
  }, [q])

  useEffect(() => {
    Promise.all([
      api<any[]>('/estados').catch(() => []),
      api<any[]>('/categorias').catch(() => []),
      api<any[]>('/localizaciones').catch(() => []),
    ]).then(([e, c, l]) => {
      setEstados(e)
      setCategorias(c)
      setLocalizaciones(l)
    })
  }, [])

  const consulta = useMemo(() => {
    const p = new URLSearchParams()
    if (q) p.set('q', q)
    if (estadoId) p.set('estadoId', estadoId)
    if (categoriaId) p.set('categoriaId', categoriaId)
    if (localizacionId) p.set('localizacionId', localizacionId)
    const s = p.toString()
    return `/equipos${s ? `?${s}` : ''}`
  }, [q, estadoId, categoriaId, localizacionId])

  const { data, loading, error } = useApi<any[]>(consulta)

  function buscar(e: React.FormEvent) {
    e.preventDefault()
    setParams(texto.trim() ? { q: texto.trim() } : {})
  }

  function limpiar() {
    setTexto('')
    setEstadoId('')
    setCategoriaId('')
    setLocalizacionId('')
    setParams({})
  }

  const hayFiltros = Boolean(q || estadoId || categoriaId || localizacionId)

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Equipos</h1>
          <p className="sub">
            Inventario completo. Cada equipo conserva su ficha, su ubicación y su historial.
          </p>
        </div>
        <Link to="/equipos/nuevo" className="btn btn-primary">
          + Nuevo equipo
        </Link>
      </div>

      <div className="filtros">
        <form className="search inline" onSubmit={buscar}>
          <input
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Etiqueta, número de serie, modelo, persona…"
          />
          <button className="btn btn-ghost" type="submit">
            Buscar
          </button>
        </form>

        <select value={estadoId} onChange={(e) => setEstadoId(e.target.value)}>
          <option value="">Todos los estados</option>
          {estados.map((e) => (
            <option key={e.id} value={e.id}>
              {e.nombre}
            </option>
          ))}
        </select>

        <select value={categoriaId} onChange={(e) => setCategoriaId(e.target.value)}>
          <option value="">Todas las categorías</option>
          {categorias.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre}
            </option>
          ))}
        </select>

        <select value={localizacionId} onChange={(e) => setLocalizacionId(e.target.value)}>
          <option value="">Todas las localizaciones</option>
          {localizaciones.map((l) => (
            <option key={l.id} value={l.id}>
              {l.nombre}
            </option>
          ))}
        </select>

        {hayFiltros && (
          <button className="btn btn-ghost btn-sm" onClick={limpiar} type="button">
            Limpiar filtros
          </button>
        )}
      </div>

      {error && <div className="alert">{error}</div>}

      <section className="panel">
        {loading && !data ? (
          <div className="empty">Cargando equipos…</div>
        ) : !data?.length ? (
          <div className="empty">
            {hayFiltros
              ? 'Ningún equipo coincide con los filtros.'
              : 'Todavía no hay equipos. Crea el primero con “Nuevo equipo”.'}
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Etiqueta</th>
                  <th>Equipo</th>
                  <th>N.º de serie</th>
                  <th>Categoría</th>
                  <th>Estado</th>
                  <th>Asignado a</th>
                  <th>Localización</th>
                  <th className="right">Mant.</th>
                  <th>Último</th>
                  <th className="right">Costo</th>
                </tr>
              </thead>
              <tbody>
                {data.map((e) => {
                  const fuera =
                    e.ultimo?.resultado === 'EN_PROCESO' &&
                    e.ultimo?.fechaEnvio &&
                    !e.ultimo?.fechaRetorno
                  return (
                    <tr key={e.id}>
                      <td>
                        <Link className="link-strong mono" to={`/equipos/${e.id}`}>
                          {e.etiqueta || e.numeroSerie}
                        </Link>
                      </td>
                      <td>
                        <span className="strong">
                          {[e.marca, e.modelo].filter(Boolean).join(' ') || e.tipo || '—'}
                        </span>
                      </td>
                      <td className="mono muted">{e.numeroSerie}</td>
                      <td>{e.categoria?.nombre ?? e.tipo ?? '—'}</td>
                      <td>
                        <EstadoBadge estado={e.estado} />
                      </td>
                      <td>{e.asignadoUsuario?.nombre ?? e.asignadoLocalizacion?.nombre ?? '—'}</td>
                      <td>{e.localizacion?.nombre ?? '—'}</td>
                      <td className="right">{e.cantidad}</td>
                      <td>
                        {e.ultimo ? (
                          <span className="row-tight">
                            {fuera && <span className="badge badge-FUERA">Fuera</span>}
                            <ResultadoBadge resultado={e.ultimo.resultado} />
                            <span className="muted small">{fecha(e.ultimo.fecha)}</span>
                          </span>
                        ) : (
                          <span className="muted">Sin mantenimientos</span>
                        )}
                      </td>
                      <td className="right">{money(e.costoTotal)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="hint">{data?.length ?? 0} equipo(s) listado(s).</p>
    </>
  )
}
