import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useApi } from '../hooks'
import { api, fecha, money } from '../api'
import { TIPOS_EQUIPO } from '../constants'
import ResultadoBadge from '../components/ResultadoBadge'

const vacio = { numeroSerie: '', tipo: 'Laptop', marca: '', modelo: '' }

export default function Equipos() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''

  const [texto, setTexto] = useState(q)
  const [mostrarForm, setMostrarForm] = useState(params.get('nuevo') === '1')
  const [nuevo, setNuevo] = useState(vacio)
  const [errNuevo, setErrNuevo] = useState('')
  const [guardando, setGuardando] = useState(false)

  const { data, loading, error } = useApi<any[]>(`/equipos?q=${encodeURIComponent(q)}`)

  useEffect(() => {
    setTexto(q)
  }, [q])

  function buscar(e: React.FormEvent) {
    e.preventDefault()
    const valor = texto.trim()
    setMostrarForm(false)
    setParams(valor ? { q: valor } : {})
  }

  function limpiar() {
    setTexto('')
    setParams({})
  }

  function alternarFormulario() {
    const abrir = !mostrarForm
    setMostrarForm(abrir)
    setErrNuevo('')
    setParams((prev) => {
      const siguiente = new URLSearchParams(prev)
      if (abrir) siguiente.set('nuevo', '1')
      else siguiente.delete('nuevo')
      return siguiente
    })
  }

  async function crearEquipo(e: React.FormEvent) {
    e.preventDefault()
    if (!nuevo.numeroSerie.trim()) {
      setErrNuevo('Escribe el número de serie')
      return
    }
    setGuardando(true)
    setErrNuevo('')
    try {
      const equipo = await api<any>('/equipos', {
        method: 'POST',
        body: JSON.stringify(nuevo),
      })
      navigate(`/equipos/${equipo.id}`)
    } catch (err: any) {
      setErrNuevo(err.message)
      setGuardando(false)
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Equipos</h1>
          <p className="sub">Cada equipo se identifica por su número de serie y guarda su historial.</p>
        </div>
        <button className="btn btn-primary" onClick={alternarFormulario}>
          {mostrarForm ? 'Cerrar' : '+ Nuevo equipo'}
        </button>
      </div>

      {mostrarForm && (
        <section className="panel">
          <div className="panel-head">
            <h2>Nuevo equipo</h2>
            <span className="muted small">Solo el número de serie es obligatorio.</span>
          </div>
          <form onSubmit={crearEquipo}>
            <div className="grid-2">
              <div className="field">
                <label>Número de serie *</label>
                <input
                  className="mono"
                  autoFocus
                  value={nuevo.numeroSerie}
                  onChange={(e) => setNuevo({ ...nuevo, numeroSerie: e.target.value })}
                  placeholder="Ej. DL-5420-7712"
                />
              </div>
              <div className="field">
                <label>Qué es</label>
                <select
                  value={nuevo.tipo}
                  onChange={(e) => setNuevo({ ...nuevo, tipo: e.target.value })}
                >
                  {TIPOS_EQUIPO.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Marca</label>
                <input
                  value={nuevo.marca}
                  onChange={(e) => setNuevo({ ...nuevo, marca: e.target.value })}
                  placeholder="Opcional"
                />
              </div>
              <div className="field">
                <label>Modelo</label>
                <input
                  value={nuevo.modelo}
                  onChange={(e) => setNuevo({ ...nuevo, modelo: e.target.value })}
                  placeholder="Opcional"
                />
              </div>
            </div>
            {errNuevo && <div className="alert">{errNuevo}</div>}
            <div className="form-actions">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={alternarFormulario}
              >
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary" disabled={guardando}>
                {guardando ? 'Guardando…' : 'Guardar equipo'}
              </button>
            </div>
          </form>
        </section>
      )}

      <div className="toolbar">
        <form className="search inline" onSubmit={buscar}>
          <input
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Buscar por número de serie, tipo, marca o modelo…"
          />
          <button className="btn btn-ghost" type="submit">
            Buscar
          </button>
          {q && (
            <button className="btn btn-ghost" type="button" onClick={limpiar}>
              Limpiar
            </button>
          )}
        </form>
      </div>

      {error && <div className="alert">{error}</div>}

      <section className="panel">
        {loading && !data ? (
          <div className="empty">Cargando equipos…</div>
        ) : !data?.length ? (
          <div className="empty">
            {q
              ? `No se encontraron equipos para “${q}”.`
              : 'Todavía no hay equipos. Registra el primero con su número de serie.'}
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Número de serie</th>
                  <th>Qué es</th>
                  <th>Marca / modelo</th>
                  <th className="right">Mant.</th>
                  <th>Último</th>
                  <th>Resultado</th>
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
                          {e.numeroSerie}
                        </Link>
                      </td>
                      <td>{e.tipo}</td>
                      <td>
                        <span className="muted">
                          {[e.marca, e.modelo].filter(Boolean).join(' ') || '—'}
                        </span>
                      </td>
                      <td className="right">{e.cantidad}</td>
                      <td>{e.ultimo ? fecha(e.ultimo.fecha) : '—'}</td>
                      <td>
                        {e.ultimo ? (
                          <span className="row-tight">
                            {fuera && <span className="badge badge-FUERA">Fuera</span>}
                            <ResultadoBadge resultado={e.ultimo.resultado} />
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

      <p className="hint">
        {data?.length ?? 0} equipo(s) listado(s). Haz clic en el número de serie para ver su
        historial.
      </p>
    </>
  )
}
