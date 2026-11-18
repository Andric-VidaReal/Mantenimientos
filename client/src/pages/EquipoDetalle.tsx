import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api, fecha, money } from '../api'
import { useApi } from '../hooks'
import { TIPOS_EQUIPO } from '../constants'
import ResultadoBadge from '../components/ResultadoBadge'
import Confirmar from '../components/Confirmar'

export default function EquipoDetalle() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data, loading, error, reload } = useApi<any>(id ? `/equipos/${id}` : null)
  const [form, setForm] = useState<any>(null)
  const [aviso, setAviso] = useState('')
  const [err, setErr] = useState('')
  const [creando, setCreando] = useState(false)
  const [confirmarBorrado, setConfirmarBorrado] = useState(false)
  const [borrando, setBorrando] = useState(false)

  useEffect(() => {
    if (!data) return
    setForm({
      numeroSerie: data.numeroSerie ?? '',
      tipo: data.tipo ?? 'Laptop',
      marca: data.marca ?? '',
      modelo: data.modelo ?? '',
      notas: data.notas ?? '',
    })
  }, [data])

  function avisar(texto: string) {
    setAviso(texto)
    setErr('')
    window.setTimeout(() => setAviso(''), 2500)
  }

  async function guardarEquipo() {
    try {
      await api(`/equipos/${id}`, { method: 'PATCH', body: JSON.stringify(form) })
      avisar('Datos del equipo guardados')
      reload()
    } catch (e: any) {
      setErr(e.message)
    }
  }

  async function eliminarEquipo() {
    setBorrando(true)
    try {
      await api(`/equipos/${id}`, { method: 'DELETE' })
      navigate('/equipos')
    } catch (e: any) {
      setErr(e.message)
      setBorrando(false)
      setConfirmarBorrado(false)
    }
  }

  async function nuevoMantenimiento() {
    setCreando(true)
    try {
      const mantenimiento = await api<any>(`/equipos/${id}/mantenimientos`, {
        method: 'POST',
        body: JSON.stringify({ fecha: new Date().toISOString() }),
      })
      navigate(`/mantenimientos/${mantenimiento.id}`)
    } catch (e: any) {
      setErr(e.message)
      setCreando(false)
    }
  }

  if (loading && !data) return <div className="empty">Cargando equipo…</div>
  if (error) return <div className="alert">{error}</div>
  if (!data || !form) return null

  const mantenimientos: any[] = data.mantenimientos ?? []
  const sinSolucion = mantenimientos.filter((m) => m.resultado === 'SIN_SOLUCION').length
  const fuera = mantenimientos.filter(
    (m) => m.resultado === 'EN_PROCESO' && m.fechaEnvio && !m.fechaRetorno,
  ).length

  return (
    <>
      <div className="page-head">
        <div>
          <div className="crumbs">
            <Link to="/equipos">Equipos</Link> <span>/</span> <span>{data.numeroSerie}</span>
          </div>
          <h1 className="mono-title">{data.numeroSerie}</h1>
          <p className="sub">
            {[data.tipo, data.marca, data.modelo].filter(Boolean).join(' · ')} · registrado{' '}
            {fecha(data.createdAt)}
          </p>
        </div>
        <div className="head-actions">
          <button className="btn btn-primary" onClick={nuevoMantenimiento} disabled={creando}>
            {creando ? 'Abriendo…' : '+ Registrar mantenimiento'}
          </button>
        </div>
      </div>

      {aviso && <div className="toast">{aviso}</div>}
      {err && <div className="alert">{err}</div>}

      <section className="stats">
        <div className="stat">
          <span className="stat-label">Mantenimientos</span>
          <strong className="stat-value">{data.totales?.cantidad ?? mantenimientos.length}</strong>
        </div>
        <div className="stat">
          <span className="stat-label">Costo total</span>
          <strong className="stat-value">{money(data.totales?.costoTotal ?? 0)}</strong>
        </div>
        <div className="stat">
          <span className="stat-label">Sin solución</span>
          <strong className="stat-value">{sinSolucion}</strong>
        </div>
        <div className="stat">
          <span className="stat-label">Fuera del taller</span>
          <strong className="stat-value">{fuera}</strong>
        </div>
      </section>

      <div className="detail-grid">
        <div className="stack-lg">
          <section className="panel">
            <div className="panel-head">
              <h2>Historial</h2>
              <span className="muted small">Más reciente primero</span>
            </div>

            {mantenimientos.length === 0 ? (
              <div className="empty">
                Este equipo todavía no tiene mantenimientos. Usa “Registrar mantenimiento”.
              </div>
            ) : (
              mantenimientos.map((m) => {
                const activoFuera =
                  m.resultado === 'EN_PROCESO' && m.fechaEnvio && !m.fechaRetorno
                return (
                  <article className="historial" key={m.id}>
                    <div className="spread">
                      <div>
                        <div className="strong">{fecha(m.fecha)}</div>
                        <div className="muted small">
                          {m.enviadoA ? `Enviado a ${m.enviadoA}` : 'Trabajo en el taller'}
                          {m.motivoEnvio ? ` · ${m.motivoEnvio}` : ''}
                          {m.fechaRetorno ? ` · regresó ${fecha(m.fechaRetorno)}` : ''}
                        </div>
                      </div>
                      <div className="row-tight">
                        {activoFuera && <span className="badge badge-FUERA">Fuera</span>}
                        <ResultadoBadge resultado={m.resultado} />
                        <span className="strong">{money(m.total)}</span>
                      </div>
                    </div>

                    {m.trabajoRealizado && <p className="historial-texto">{m.trabajoRealizado}</p>}
                    {m.tareas?.length > 0 && (
                      <div className="chips-lista chips-mini">
                        {m.tareas.map((tarea: string) => (
                          <span className="chip chip-mini" key={tarea}>
                            {tarea}
                          </span>
                        ))}
                      </div>
                    )}
                    {m.solucion && (
                      <p className="historial-texto">
                        <strong>Solución:</strong> {m.solucion}
                      </p>
                    )}
                    {m.pendiente && (
                      <p className="historial-texto muted">
                        <strong>Pendiente:</strong> {m.pendiente}
                      </p>
                    )}
                    {m.notas && (
                      <p className="historial-texto">
                        <strong>Notas:</strong> {m.notas}
                      </p>
                    )}

                    <div className="historial-foot">
                      <span className="muted small">
                        Mano de obra {money(m.costoManoObra)} · Repuestos {money(m.costoRepuestos)}
                        {m.costoEnvio > 0 ? ` · Envío ${money(m.costoEnvio)}` : ''}
                      </span>
                      <Link to={`/mantenimientos/${m.id}`} className="btn btn-ghost btn-sm">
                        Abrir
                      </Link>
                    </div>
                  </article>
                )
              })
            )}
          </section>
        </div>

        <div className="stack-lg">
          <section className="panel">
            <h2>Datos del equipo</h2>
            <div className="field">
              <label>Número de serie</label>
              <input
                className="mono"
                value={form.numeroSerie}
                onChange={(e) => setForm({ ...form, numeroSerie: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Qué es</label>
              <select value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })}>
                {TIPOS_EQUIPO.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="grid-2">
              <div className="field">
                <label>Marca</label>
                <input
                  value={form.marca}
                  onChange={(e) => setForm({ ...form, marca: e.target.value })}
                  placeholder="Opcional"
                />
              </div>
              <div className="field">
                <label>Modelo</label>
                <input
                  value={form.modelo}
                  onChange={(e) => setForm({ ...form, modelo: e.target.value })}
                  placeholder="Opcional"
                />
              </div>
            </div>
            <div className="field">
              <label>Notas del equipo</label>
              <textarea
                rows={3}
                value={form.notas}
                onChange={(e) => setForm({ ...form, notas: e.target.value })}
                placeholder="Ubicación, responsable, detalles fijos…"
              />
            </div>
            <button className="btn btn-primary w-full" onClick={guardarEquipo}>
              Guardar datos
            </button>
          </section>
        </div>
      </div>

      <div className="zona-peligro">
        <span>¿Necesitas borrar este equipo?</span>
        <button className="enlace-peligro" onClick={() => setConfirmarBorrado(true)}>
          Eliminar equipo…
        </button>
      </div>

      <Confirmar
        abierto={confirmarBorrado}
        titulo="¿Eliminar este equipo?"
        mensaje={`Se borrará el equipo ${data.numeroSerie} y todo su historial (${mantenimientos.length} ${
          mantenimientos.length === 1 ? 'mantenimiento' : 'mantenimientos'
        }). No se puede deshacer.`}
        textoConfirmar="Sí, eliminar equipo"
        ocupado={borrando}
        onCancelar={() => setConfirmarBorrado(false)}
        onConfirmar={eliminarEquipo}
      />
    </>
  )
}
