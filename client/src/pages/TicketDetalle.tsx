import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, fecha, fechaHora, diasDesde, money } from '../api'
import { useApi } from '../hooks'
import EstadoBadge from '../components/EstadoBadge'
import {
  CHECKLIST_BASE,
  ESTADOS_UI,
  MEDIOS_ENVIO,
  MOTIVOS_TRASLADO,
  OPCIONES_CHECKLIST,
  PRIORIDADES,
  TIPOS_FALLA,
  labelEstado,
} from '../constants'

const hoyISO = () => new Date().toISOString().slice(0, 10)

const checklistVacio = () =>
  Object.fromEntries(CHECKLIST_BASE.map((item) => [item, 'Bueno'])) as Record<string, string>

const checklistAArray = (mapa: Record<string, string>) =>
  CHECKLIST_BASE.map((item) => ({ item, estado: mapa[item] }))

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

  // Traslados a talleres / laboratorios externos
  const [terceros, setTerceros] = useState<any[]>([])
  const [modoTraslado, setModoTraslado] = useState<'envio' | 'retorno' | null>(null)
  const [trasladoActivo, setTrasladoActivo] = useState<any>(null)
  const [envio, setEnvio] = useState({
    terceroId: '',
    nombreTercero: '',
    contacto: '',
    telefono: '',
    motivo: MOTIVOS_TRASLADO[0],
    medioEnvio: MEDIOS_ENVIO[0],
    guia: '',
    responsableEnvio: '',
    receptor: '',
    costoEnvio: '',
    fechaSalida: hoyISO(),
    fechaEstimadaRetorno: '',
    notas: '',
    checklist: checklistVacio(),
  })
  const [retorno, setRetorno] = useState({
    fechaRetorno: hoyISO(),
    recibidoPor: '',
    costoEnvio: '',
    notasRetorno: '',
    checklist: checklistVacio(),
  })

  useEffect(() => {
    api<any[]>('/terceros')
      .then(setTerceros)
      .catch(() => setTerceros([]))
  }, [])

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

  function iniciarEnvio() {
    setEnvio({
      terceroId: '',
      nombreTercero: '',
      contacto: '',
      telefono: '',
      motivo: MOTIVOS_TRASLADO[0],
      medioEnvio: MEDIOS_ENVIO[0],
      guia: '',
      responsableEnvio: '',
      receptor: '',
      costoEnvio: '',
      fechaSalida: hoyISO(),
      fechaEstimadaRetorno: '',
      notas: '',
      checklist: checklistVacio(),
    })
    setTrasladoActivo(null)
    setModoTraslado('envio')
  }

  function iniciarRetorno(traslado: any) {
    setRetorno({
      fechaRetorno: hoyISO(),
      recibidoPor: '',
      costoEnvio: String(traslado.costoEnvio ?? ''),
      notasRetorno: '',
      checklist: checklistVacio(),
    })
    setTrasladoActivo(traslado)
    setModoTraslado('retorno')
  }

  function elegirTercero(valor: string) {
    const t = terceros.find((x) => String(x.id) === valor)
    setEnvio((prev) => ({
      ...prev,
      terceroId: valor,
      contacto: t?.contacto ?? prev.contacto,
      telefono: t?.telefono ?? prev.telefono,
    }))
  }

  async function enviarAExterno() {
    if (!envio.terceroId && !envio.nombreTercero.trim()) {
      setErr('Elige el taller de la lista o escribe su nombre')
      return
    }
    const ok = await ejecutar(
      () =>
        api(`/tickets/${id}/traslados`, {
          method: 'POST',
          body: JSON.stringify({
            terceroId: envio.terceroId || undefined,
            nombreTercero: envio.nombreTercero,
            contacto: envio.contacto,
            telefono: envio.telefono,
            motivo: envio.motivo,
            medioEnvio: envio.medioEnvio,
            guia: envio.guia,
            responsableEnvio: envio.responsableEnvio,
            receptor: envio.receptor,
            costoEnvio: Number(envio.costoEnvio || 0),
            fechaSalida: envio.fechaSalida || null,
            fechaEstimadaRetorno: envio.fechaEstimadaRetorno || null,
            notas: envio.notas,
            checklistSalida: checklistAArray(envio.checklist),
          }),
        }),
      'Envío registrado',
    )
    if (ok) setModoTraslado(null)
  }

  async function registrarRetorno() {
    if (!trasladoActivo) return
    const ok = await ejecutar(
      () =>
        api(`/tickets/${id}/traslados/${trasladoActivo.id}/retorno`, {
          method: 'PATCH',
          body: JSON.stringify({
            fechaRetorno: retorno.fechaRetorno || null,
            recibidoPor: retorno.recibidoPor,
            costoEnvio: retorno.costoEnvio === '' ? undefined : Number(retorno.costoEnvio),
            notasRetorno: retorno.notasRetorno,
            checklistRetorno: checklistAArray(retorno.checklist),
          }),
        }),
      'Retorno registrado',
    )
    if (ok) setModoTraslado(null)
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

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Traslados a externos</h2>
            <span className="muted small">
              Cómo salió, cuándo, con quién y cómo regresó el equipo.
            </span>
          </div>
          <button className="btn btn-ghost" onClick={iniciarEnvio} disabled={modoTraslado === 'envio'}>
            + Registrar envío
          </button>
        </div>

        {!data.traslados?.length && modoTraslado === null && (
          <div className="empty">Este ticket no tiene traslados a talleres externos.</div>
        )}

        {data.traslados?.map((tr: any) => {
          const activo = !tr.fechaRetorno
          return (
            <div className="traslado" key={tr.id}>
              <div className="spread">
                <div>
                  <div className="strong">
                    {tr.nombreTercero}{' '}
                    <span className={`badge ${activo ? 'badge-EN_TERCERO' : 'badge-LISTO'}`}>
                      {activo ? 'Fuera del taller' : 'Retornado'}
                    </span>
                  </div>
                  <div className="muted small">
                    {tr.motivo} · {tr.medioEnvio}
                    {tr.guia ? ` · Guía ${tr.guia}` : ''}
                  </div>
                </div>
                {activo && (
                  <button className="btn btn-ghost" onClick={() => iniciarRetorno(tr)}>
                    Registrar retorno
                  </button>
                )}
              </div>

              <dl className="data-list mt">
                <dt>Salió</dt>
                <dd>{fecha(tr.fechaSalida)}</dd>
                {tr.fechaEstimadaRetorno && (
                  <>
                    <dt>Retorno estimado</dt>
                    <dd>{fecha(tr.fechaEstimadaRetorno)}</dd>
                  </>
                )}
                <dt>Regresó</dt>
                <dd>{tr.fechaRetorno ? fecha(tr.fechaRetorno) : 'Pendiente'}</dd>
                {tr.contacto && (
                  <>
                    <dt>Contacto</dt>
                    <dd>
                      {tr.contacto}
                      {tr.telefono ? ` · ${tr.telefono}` : ''}
                    </dd>
                  </>
                )}
                <dt>Lo llevó</dt>
                <dd>{tr.responsableEnvio || '—'}</dd>
                <dt>Lo recibió allá</dt>
                <dd>{tr.receptor || '—'}</dd>
                {tr.recibidoPor && (
                  <>
                    <dt>Recibido al volver</dt>
                    <dd>{tr.recibidoPor}</dd>
                  </>
                )}
                <dt>Costo de envío</dt>
                <dd>{money(tr.costoEnvio)}</dd>
              </dl>

              {tr.notas && <p className="hint">Envío: {tr.notas}</p>}
              {tr.notasRetorno && <p className="hint">Regreso: {tr.notasRetorno}</p>}

              {tr.checklistSalida?.length > 0 && (
                <details className="mt">
                  <summary className="small">Estado del equipo al enviarlo</summary>
                  <div className="table-wrap mt">
                    <table>
                      <thead>
                        <tr>
                          <th>Componente</th>
                          <th>Estado</th>
                        </tr>
                      </thead>
                      <tbody>
                        {tr.checklistSalida.map((c: any) => (
                          <tr key={c.item}>
                            <td>{c.item}</td>
                            <td>{c.estado}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </details>
              )}

              {tr.checklistRetorno?.length > 0 && (
                <details className="mt">
                  <summary className="small">Estado del equipo al regresar</summary>
                  <div className="table-wrap mt">
                    <table>
                      <thead>
                        <tr>
                          <th>Componente</th>
                          <th>Estado</th>
                        </tr>
                      </thead>
                      <tbody>
                        {tr.checklistRetorno.map((c: any) => (
                          <tr key={c.item}>
                            <td>{c.item}</td>
                            <td>{c.estado}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </details>
              )}
            </div>
          )
        })}

        {modoTraslado === 'envio' && (
          <div className="traslado-form">
            <div className="spread">
              <h3>Registrar envío a externo</h3>
              <button className="btn-icon" onClick={() => setModoTraslado(null)} title="Cerrar">
                ×
              </button>
            </div>

            <div className="grid-2">
              <div className="field">
                <label>Taller / laboratorio</label>
                <select value={envio.terceroId} onChange={(e) => elegirTercero(e.target.value)}>
                  <option value="">— Escribir uno nuevo —</option>
                  {terceros.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.nombre}
                    </option>
                  ))}
                </select>
              </div>

              {!envio.terceroId && (
                <div className="field">
                  <label>Nombre del externo *</label>
                  <input
                    value={envio.nombreTercero}
                    onChange={(e) => setEnvio({ ...envio, nombreTercero: e.target.value })}
                    placeholder="Ej. Laboratorio Ríos"
                  />
                </div>
              )}

              <div className="field">
                <label>Contacto</label>
                <input
                  value={envio.contacto}
                  onChange={(e) => setEnvio({ ...envio, contacto: e.target.value })}
                  placeholder="Persona de contacto"
                />
              </div>
              <div className="field">
                <label>Teléfono</label>
                <input
                  value={envio.telefono}
                  onChange={(e) => setEnvio({ ...envio, telefono: e.target.value })}
                  placeholder="8888-0000"
                />
              </div>
              <div className="field">
                <label>Motivo</label>
                <select value={envio.motivo} onChange={(e) => setEnvio({ ...envio, motivo: e.target.value })}>
                  {MOTIVOS_TRASLADO.map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Cómo se envió</label>
                <select
                  value={envio.medioEnvio}
                  onChange={(e) => setEnvio({ ...envio, medioEnvio: e.target.value })}
                >
                  {MEDIOS_ENVIO.map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Número de guía / referencia</label>
                <input
                  value={envio.guia}
                  onChange={(e) => setEnvio({ ...envio, guia: e.target.value })}
                  placeholder="Ej. GUIA-2026-118"
                />
              </div>
              <div className="field">
                <label>Costo de envío</label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={envio.costoEnvio}
                  onChange={(e) => setEnvio({ ...envio, costoEnvio: e.target.value })}
                  placeholder="0.00"
                />
              </div>
              <div className="field">
                <label>Quién lo llevó</label>
                <input
                  value={envio.responsableEnvio}
                  onChange={(e) => setEnvio({ ...envio, responsableEnvio: e.target.value })}
                  placeholder="Técnico, recepción, mensajero…"
                />
              </div>
              <div className="field">
                <label>Quién lo recibió allá</label>
                <input
                  value={envio.receptor}
                  onChange={(e) => setEnvio({ ...envio, receptor: e.target.value })}
                  placeholder="Nombre en el externo"
                />
              </div>
              <div className="field">
                <label>Fecha de salida</label>
                <input
                  type="date"
                  value={envio.fechaSalida}
                  onChange={(e) => setEnvio({ ...envio, fechaSalida: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Retorno estimado</label>
                <input
                  type="date"
                  value={envio.fechaEstimadaRetorno}
                  onChange={(e) => setEnvio({ ...envio, fechaEstimadaRetorno: e.target.value })}
                />
              </div>
            </div>

            <div className="field">
              <label>Notas del envío</label>
              <textarea
                rows={2}
                value={envio.notas}
                onChange={(e) => setEnvio({ ...envio, notas: e.target.value })}
                placeholder="Qué se envía, con qué accesorios, instrucciones…"
              />
            </div>

            <label>Estado del equipo al enviarlo</label>
            <div className="grid-3">
              {CHECKLIST_BASE.map((item) => (
                <div className="field" key={item}>
                  <label>{item}</label>
                  <select
                    value={envio.checklist[item]}
                    onChange={(e) =>
                      setEnvio({ ...envio, checklist: { ...envio.checklist, [item]: e.target.value } })
                    }
                  >
                    {OPCIONES_CHECKLIST.map((op) => (
                      <option key={op}>{op}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            <div className="form-actions">
              <button className="btn btn-ghost" onClick={() => setModoTraslado(null)}>
                Cancelar
              </button>
              <button className="btn btn-primary" onClick={enviarAExterno}>
                Guardar envío
              </button>
            </div>
          </div>
        )}

        {modoTraslado === 'retorno' && trasladoActivo && (
          <div className="traslado-form">
            <div className="spread">
              <h3>Registrar retorno de {trasladoActivo.nombreTercero}</h3>
              <button className="btn-icon" onClick={() => setModoTraslado(null)} title="Cerrar">
                ×
              </button>
            </div>

            <div className="grid-2">
              <div className="field">
                <label>Fecha de retorno</label>
                <input
                  type="date"
                  value={retorno.fechaRetorno}
                  onChange={(e) => setRetorno({ ...retorno, fechaRetorno: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Quién lo recibió</label>
                <input
                  value={retorno.recibidoPor}
                  onChange={(e) => setRetorno({ ...retorno, recibidoPor: e.target.value })}
                  placeholder="Nombre de quien lo recibe"
                />
              </div>
              <div className="field">
                <label>Costo final del envío</label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={retorno.costoEnvio}
                  onChange={(e) => setRetorno({ ...retorno, costoEnvio: e.target.value })}
                />
              </div>
            </div>

            <div className="field">
              <label>Observaciones del regreso</label>
              <textarea
                rows={2}
                value={retorno.notasRetorno}
                onChange={(e) => setRetorno({ ...retorno, notasRetorno: e.target.value })}
                placeholder="Cómo vino el equipo, qué se reparó, accesorios…"
              />
            </div>

            <label>Estado del equipo al regresar</label>
            <div className="grid-3">
              {CHECKLIST_BASE.map((item) => (
                <div className="field" key={item}>
                  <label>{item}</label>
                  <select
                    value={retorno.checklist[item]}
                    onChange={(e) =>
                      setRetorno({ ...retorno, checklist: { ...retorno.checklist, [item]: e.target.value } })
                    }
                  >
                    {OPCIONES_CHECKLIST.map((op) => (
                      <option key={op}>{op}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            <div className="form-actions">
              <button className="btn btn-ghost" onClick={() => setModoTraslado(null)}>
                Cancelar
              </button>
              <button className="btn btn-primary" onClick={registrarRetorno}>
                Guardar retorno
              </button>
            </div>
          </div>
        )}
      </section>
    </>
  )
}
