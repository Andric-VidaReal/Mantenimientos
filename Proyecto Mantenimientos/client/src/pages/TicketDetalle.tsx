import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, fecha, fechaHora, diasDesde, money } from '../api'
import { useApi } from '../hooks'
import EstadoBadge from '../components/EstadoBadge'
import { ESTADOS_UI, OPCIONES_CHECKLIST, PRIORIDADES, TIPOS_FALLA, labelEstado } from '../constants'

export default function TicketDetalle() {
  const { id } = useParams()
  const { data, loading, error, reload } = useApi<any>(id ? `/tickets/${id}` : null)
  const [form, setForm] = useState<any>(null)
  const [nuevoEstado, setNuevoEstado] = useState('')
  const [notaEstado, setNotaEstado] = useState('')
  const [nota, setNota] = useState('')
  const [repuesto, setRepuesto] = useState({ descripcion: '', cantidad: '1', costoUnitario: '' })
  const [aviso, setAviso] = useState('')
  const [err, setErr] = useState('')

  useEffect(() => {
    if (!data) return
    setForm({
      problemaReportado: data.problemaReportado ?? '',
      diagnostico: data.diagnostico ?? '',
      tipoFalla: data.tipoFalla ?? '',
      solucion: data.solucion ?? '',
      tecnico: data.tecnico ?? '',
      prioridad: data.prioridad ?? 'NORMAL',
      costoManoObra: String(data.costoManoObra ?? 0),
      costoDiagnostico: String(data.costoDiagnostico ?? 0),
      garantiaDias: String(data.garantiaDias ?? 0),
      fechaPromesa: data.fechaPromesa ? String(data.fechaPromesa).slice(0, 10) : '',
      fechaEntrega: data.fechaEntrega ? String(data.fechaEntrega).slice(0, 10) : '',
      fechaEnvio: data.fechaEnvio ? String(data.fechaEnvio).slice(0, 10) : '',
      fechaRetorno: data.fechaRetorno ? String(data.fechaRetorno).slice(0, 10) : '',
      enviadoA: data.enviadoA ?? '',
      checklist: Array.isArray(data.checklist) ? data.checklist : [],
    })
    setNuevoEstado(data.estado)
  }, [data])

  function set(campo: string, valor: any) {
    setForm((prev: any) => ({ ...prev, [campo]: valor }))
  }

  function avisar(texto: string) {
    setAviso(texto)
    setErr('')
    window.setTimeout(() => setAviso(''), 2500)
  }

  async function ejecutar(accion: () => Promise<any>, mensaje: string) {
    try {
      await accion()
      avisar(mensaje)
      reload()
      return true
    } catch (e: any) {
      setErr(e.message)
      return false
    }
  }

  async function guardar() {
    await ejecutar(
      () =>
        api(`/tickets/${id}`, {
          method: 'PATCH',
          body: JSON.stringify({
            ...form,
            costoManoObra: Number(form.costoManoObra || 0),
            costoDiagnostico: Number(form.costoDiagnostico || 0),
            garantiaDias: Number(form.garantiaDias || 0),
          }),
        }),
      'Cambios guardados',
    )
  }

  async function cambiarEstado() {
    if (!nuevoEstado || nuevoEstado === data?.estado) return
    const ok = await ejecutar(
      () =>
        api(`/tickets/${id}/estado`, {
          method: 'POST',
          body: JSON.stringify({ estado: nuevoEstado, nota: notaEstado }),
        }),
      'Estado actualizado',
    )
    if (ok) setNotaEstado('')
  }

  async function agregarNota() {
    if (!nota.trim()) return
    const ok = await ejecutar(
      () => api(`/tickets/${id}/eventos`, { method: 'POST', body: JSON.stringify({ nota }) }),
      'Nota agregada',
    )
    if (ok) setNota('')
  }

  async function agregarRepuesto() {
    if (!repuesto.descripcion.trim()) return
    const ok = await ejecutar(
      () =>
        api(`/tickets/${id}/repuestos`, {
          method: 'POST',
          body: JSON.stringify({
            descripcion: repuesto.descripcion,
            cantidad: Number(repuesto.cantidad || 1),
            costoUnitario: Number(repuesto.costoUnitario || 0),
          }),
        }),
      'Repuesto agregado',
    )
    if (ok) setRepuesto({ descripcion: '', cantidad: '1', costoUnitario: '' })
  }

  async function borrarRepuesto(repuestoId: number) {
    await ejecutar(
      () => api(`/tickets/${id}/repuestos/${repuestoId}`, { method: 'DELETE' }),
      'Repuesto eliminado',
    )
  }

  if (loading && !data) return <div className="empty">Cargando ticket…</div>
  if (error) return <div className="alert">{error}</div>
  if (!data || !form) return null

  const total = Number(form.costoManoObra || 0) + Number(form.costoDiagnostico || 0) + data.totalRepuestos

  return (
    <>
      <div className="page-head">
        <div>
          <div className="crumbs">
            <Link to="/tickets">Tickets</Link> <span>/</span> <span>{data.numero}</span>
          </div>
          <h1>{data.numero}</h1>
          <p className="sub">
            Ingresó {fecha(data.fechaIngreso)} · {diasDesde(data.fechaIngreso)} días en taller ·{' '}
            {data.cliente?.nombre ?? 'Sin cliente'}
          </p>
        </div>
        <div className="head-actions">
          <EstadoBadge estado={data.estado} />
          <span className={`prio prio-${data.prioridad}`}>{data.prioridad}</span>
          <button className="btn btn-primary" onClick={guardar}>
            Guardar cambios
          </button>
        </div>
      </div>

      {aviso && <div className="toast">{aviso}</div>}
      {err && <div className="alert">{err}</div>}

      <div className="detail-grid">
        <div className="stack-lg">
          <section className="panel">
            <h2>Falla y diagnóstico</h2>
            <div className="field">
              <label>Problema reportado por el usuario</label>
              <textarea
                rows={3}
                value={form.problemaReportado}
                onChange={(e) => set('problemaReportado', e.target.value)}
              />
            </div>
            <div className="field">
              <label>Problema encontrado / diagnóstico</label>
              <textarea
                rows={3}
                value={form.diagnostico}
                onChange={(e) => set('diagnostico', e.target.value)}
                placeholder="Lo que realmente se encontró al revisar el equipo"
              />
            </div>
            <div className="grid-2">
              <div className="field">
                <label>Tipo de falla</label>
                <select value={form.tipoFalla} onChange={(e) => set('tipoFalla', e.target.value)}>
                  <option value="">Sin clasificar</option>
                  {TIPOS_FALLA.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Prioridad</label>
                <select value={form.prioridad} onChange={(e) => set('prioridad', e.target.value)}>
                  {PRIORIDADES.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="field">
              <label>Solución aplicada</label>
              <textarea
                rows={3}
                value={form.solucion}
                onChange={(e) => set('solucion', e.target.value)}
                placeholder="Qué se hizo para resolverlo (o por qué no es reparable)"
              />
            </div>
            <div className="grid-2">
              <div className="field">
                <label>Técnico</label>
                <input value={form.tecnico} onChange={(e) => set('tecnico', e.target.value)} />
              </div>
              <div className="field">
                <label>Garantía de la reparación (días)</label>
                <input
                  type="number"
                  min={0}
                  value={form.garantiaDias}
                  onChange={(e) => set('garantiaDias', e.target.value)}
                />
              </div>
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2>Checklist de recepción y salida</h2>
              <span className="muted small">“Antes” se llena al recibir, “después” al reparar</span>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Componente</th>
                    <th>Al recibir</th>
                    <th>Al entregar</th>
                  </tr>
                </thead>
                <tbody>
                  {form.checklist.map((item: any, index: number) => (
                    <tr key={item.item ?? index}>
                      <td>{item.item}</td>
                      <td>{item.antes || '—'}</td>
                      <td>
                        <select
                          value={item.despues ?? ''}
                          onChange={(e) => {
                            const copia = [...form.checklist]
                            copia[index] = { ...copia[index], despues: e.target.value }
                            set('checklist', copia)
                          }}
                        >
                          <option value="">Sin revisar</option>
                          {OPCIONES_CHECKLIST.map((op) => (
                            <option key={op}>{op}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                  {form.checklist.length === 0 && (
                    <tr>
                      <td colSpan={3} className="muted">
                        Este ticket no tiene checklist.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            {data.accesorios?.length > 0 && (
              <p className="hint">Accesorios entregados: {data.accesorios.join(', ')}.</p>
            )}
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2>Repuestos usados</h2>
              <span className="muted small">{money(data.totalRepuestos)}</span>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Descripción</th>
                    <th className="right">Cant.</th>
                    <th className="right">Costo unit.</th>
                    <th className="right">Subtotal</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {data.repuestos?.map((r: any) => (
                    <tr key={r.id}>
                      <td>{r.descripcion}</td>
                      <td className="right">{r.cantidad}</td>
                      <td className="right">{money(r.costoUnitario)}</td>
                      <td className="right">{money(r.cantidad * r.costoUnitario)}</td>
                      <td className="right">
                        <button className="btn-icon" onClick={() => borrarRepuesto(r.id)} title="Eliminar">
                          ×
                        </button>
                      </td>
                    </tr>
                  ))}
                  {!data.repuestos?.length && (
                    <tr>
                      <td colSpan={5} className="muted">
                        Sin repuestos registrados.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="row mt">
              <input
                placeholder="Descripción del repuesto"
                value={repuesto.descripcion}
                onChange={(e) => setRepuesto({ ...repuesto, descripcion: e.target.value })}
              />
              <input
                type="number"
                min={1}
                className="w-small"
                value={repuesto.cantidad}
                onChange={(e) => setRepuesto({ ...repuesto, cantidad: e.target.value })}
              />
              <input
                type="number"
                min={0}
                step="0.01"
                className="w-small"
                placeholder="Costo"
                value={repuesto.costoUnitario}
                onChange={(e) => setRepuesto({ ...repuesto, costoUnitario: e.target.value })}
              />
              <button className="btn btn-ghost" onClick={agregarRepuesto} type="button">
                Agregar
              </button>
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2>Bitácora del ticket</h2>
            </div>
            <div className="timeline">
              {(data.eventos ?? []).map((e: any) => (
                <div className="timeline-item" key={e.id}>
                  <span className={`timeline-dot dot-${e.estado ?? 'NOTA'}`} />
                  <div className="timeline-body">
                    <div className="spread">
                      <strong>{e.estado ? labelEstado(e.estado) : 'Nota'}</strong>
                      <span className="muted small">
                        {fechaHora(e.createdAt)} · {e.usuario ?? 'sistema'}
                      </span>
                    </div>
                    {e.nota && <p className="small muted">{e.nota}</p>}
                  </div>
                </div>
              ))}
            </div>
            <div className="row mt">
              <input
                placeholder="Agregar una nota al historial…"
                value={nota}
                onChange={(e) => setNota(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && agregarNota()}
              />
              <button className="btn btn-ghost" onClick={agregarNota} type="button">
                Agregar nota
              </button>
            </div>
          </section>
        </div>

        <div className="stack-lg">
          <section className="panel">
            <h2>Estado</h2>
            <p className="sub">
              Actual: <EstadoBadge estado={data.estado} />
            </p>
            <div className="field">
              <label>Cambiar a</label>
              <select value={nuevoEstado} onChange={(e) => setNuevoEstado(e.target.value)}>
                {ESTADOS_UI.map((e) => (
                  <option key={e.value} value={e.value}>
                    {e.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Nota del cambio (opcional)</label>
              <input
                value={notaEstado}
                onChange={(e) => setNotaEstado(e.target.value)}
                placeholder="Ej. Cliente aprobó por teléfono"
              />
            </div>
            <button
              className="btn btn-primary w-full"
              onClick={cambiarEstado}
              disabled={nuevoEstado === data.estado}
            >
              Cambiar estado
            </button>
          </section>

          <section className="panel">
            <h2>Equipo y cliente</h2>
            <dl className="data-list">
              <dt>Equipo</dt>
              <dd>
                {data.equipo.marca} {data.equipo.modelo}
              </dd>
              <dt>Número de serie</dt>
              <dd className="mono">{data.equipo.numeroSerie}</dd>
              <dt>Tipo</dt>
              <dd>{data.equipo.tipo}</dd>
              <dt>Cliente</dt>
              <dd>{data.cliente?.nombre ?? 'Sin cliente'}</dd>
              {data.cliente?.telefono && (
                <>
                  <dt>Teléfono</dt>
                  <dd>{data.cliente.telefono}</dd>
                </>
              )}
              <dt>Ingreso</dt>
              <dd>{fecha(data.fechaIngreso)}</dd>
              <dt>Prometido</dt>
              <dd>{fecha(data.fechaPromesa)}</dd>
              <dt>Entrega</dt>
              <dd>{fecha(data.fechaEntrega)}</dd>
            </dl>
            <Link className="btn btn-ghost w-full mt" to={`/tickets?q=${encodeURIComponent(data.equipo.numeroSerie)}`}>
              Ver historial del equipo
            </Link>
          </section>

          <section className="panel">
            <h2>Enviado a tercero</h2>
            <div className="field">
              <label>Taller / laboratorio</label>
              <input
                value={form.enviadoA}
                onChange={(e) => set('enviadoA', e.target.value)}
                placeholder="Nombre del taller externo"
              />
            </div>
            <div className="grid-2">
              <div className="field">
                <label>Fecha de envío</label>
                <input type="date" value={form.fechaEnvio} onChange={(e) => set('fechaEnvio', e.target.value)} />
              </div>
              <div className="field">
                <label>Fecha de retorno</label>
                <input
                  type="date"
                  value={form.fechaRetorno}
                  onChange={(e) => set('fechaRetorno', e.target.value)}
                />
              </div>
            </div>
          </section>

          <section className="panel">
            <h2>Costos</h2>
            <div className="field">
              <label>Mano de obra</label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={form.costoManoObra}
                onChange={(e) => set('costoManoObra', e.target.value)}
              />
            </div>
            <div className="field">
              <label>Diagnóstico</label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={form.costoDiagnostico}
                onChange={(e) => set('costoDiagnostico', e.target.value)}
              />
            </div>
            <dl className="data-list">
              <dt>Repuestos</dt>
              <dd className="right">{money(data.totalRepuestos)}</dd>
              <dt className="total-label">Total</dt>
              <dd className="right total-value">{money(total)}</dd>
            </dl>
            <p className="hint">Recuerda guardar para aplicar los cambios.</p>
          </section>
        </div>
      </div>
    </>
  )
}
