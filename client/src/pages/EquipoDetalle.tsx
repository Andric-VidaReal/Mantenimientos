import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api, fecha, money } from '../api'
import { useApi } from '../hooks'
import ResultadoBadge from '../components/ResultadoBadge'
import Confirmar from '../components/Confirmar'

export default function EquipoDetalle() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data, loading, error } = useApi<any>(id ? `/equipos/${id}` : null)
  const [err, setErr] = useState('')
  const [creando, setCreando] = useState(false)
  const [confirmarBorrado, setConfirmarBorrado] = useState(false)
  const [borrando, setBorrando] = useState(false)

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
  if (!data) return null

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
          <Link to={`/equipos/${id}/editar`} className="btn btn-ghost">
            Editar ficha
          </Link>
          <button className="btn btn-primary" onClick={nuevoMantenimiento} disabled={creando}>
            {creando ? 'Abriendo…' : '+ Registrar mantenimiento'}
          </button>
        </div>
      </div>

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
            <div className="panel-head">
              <h2>Ficha</h2>
              <Link to={`/equipos/${id}/editar`} className="small">
                Editar
              </Link>
            </div>
            <dl className="datos">
              <div>
                <dt>Etiqueta</dt>
                <dd className="mono">{data.etiqueta || '—'}</dd>
              </div>
              <div>
                <dt>N.º de serie</dt>
                <dd className="mono">{data.numeroSerie}</dd>
              </div>
              <div>
                <dt>Estado</dt>
                <dd>
                  {data.estado ? (
                    <span
                      className="estado-badge"
                      style={{
                        borderColor: `${data.estado.color}55`,
                        background: `${data.estado.color}14`,
                      }}
                    >
                      <span className="punto-color" style={{ background: data.estado.color }} />
                      {data.estado.nombre}
                    </span>
                  ) : (
                    '—'
                  )}
                </dd>
              </div>
              <div>
                <dt>Categoría</dt>
                <dd>{data.categoria?.nombre ?? data.tipo ?? '—'}</dd>
              </div>
              <div>
                <dt>Modelo</dt>
                <dd>{[data.marca, data.modelo].filter(Boolean).join(' ') || '—'}</dd>
              </div>
              <div>
                <dt>Empresa</dt>
                <dd>{data.empresa?.nombre ?? '—'}</dd>
              </div>
              <div>
                <dt>Localización</dt>
                <dd>{data.localizacion?.nombre ?? '—'}</dd>
              </div>
              <div>
                <dt>Asignado a</dt>
                <dd>
                  {data.asignadoUsuario?.nombre ?? data.asignadoLocalizacion?.nombre ?? '—'}
                </dd>
              </div>
              <div>
                <dt>Proveedor</dt>
                <dd>{data.proveedor?.nombre ?? '—'}</dd>
              </div>
            </dl>
          </section>

          <section className="panel">
            <h2>Compra y garantía</h2>
            <dl className="datos">
              <div>
                <dt>Compra</dt>
                <dd>{data.fechaCompra ? fecha(data.fechaCompra) : '—'}</dd>
              </div>
              <div>
                <dt>Precio</dt>
                <dd>{data.costoCompra != null ? money(data.costoCompra) : '—'}</dd>
              </div>
              <div>
                <dt>N.º orden</dt>
                <dd>{data.numeroOrden || '—'}</dd>
              </div>
              <div>
                <dt>Garantía</dt>
                <dd>{data.garantiaMeses ? `${data.garantiaMeses} meses` : '—'}</dd>
              </div>
              <div>
                <dt>Vida útil</dt>
                <dd>{data.eolMeses ? `${data.eolMeses} meses` : '—'}</dd>
              </div>
            </dl>
          </section>

          {(data.os ||
            data.ram ||
            data.cpu ||
            data.gpu ||
            data.anio ||
            data.almacenamiento ||
            data.perfil ||
            data.responsable) && (
            <section className="panel">
              <h2>Especificaciones</h2>
              <dl className="datos">
                {data.os && (
                  <div>
                    <dt>SO</dt>
                    <dd>{data.os}</dd>
                  </div>
                )}
                {data.ram && (
                  <div>
                    <dt>RAM</dt>
                    <dd>{data.ram}</dd>
                  </div>
                )}
                {data.cpu && (
                  <div>
                    <dt>CPU</dt>
                    <dd>{data.cpu}</dd>
                  </div>
                )}
                {data.gpu && (
                  <div>
                    <dt>GPU</dt>
                    <dd>{data.gpu}</dd>
                  </div>
                )}
                {data.anio && (
                  <div>
                    <dt>Año</dt>
                    <dd>{data.anio}</dd>
                  </div>
                )}
                {data.almacenamiento && (
                  <div>
                    <dt>Almacenamiento</dt>
                    <dd>{data.almacenamiento}</dd>
                  </div>
                )}
                {data.perfil && (
                  <div>
                    <dt>Perfil</dt>
                    <dd>{data.perfil}</dd>
                  </div>
                )}
                {data.responsable && (
                  <div>
                    <dt>Responsable</dt>
                    <dd>{data.responsable}</dd>
                  </div>
                )}
              </dl>
            </section>
          )}

          {data.notas && (
            <section className="panel">
              <h2>Notas</h2>
              <p className="historial-texto">{data.notas}</p>
            </section>
          )}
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
