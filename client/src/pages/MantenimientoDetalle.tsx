import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api, diasDesde, fecha, money } from '../api'
import { useApi } from '../hooks'
import { MEDIOS_ENVIO, MOTIVOS_ENVIO, TAREAS_MANTENIMIENTO, CHECKLIST_EQUIPO, TIPOS_MANTENIMIENTO } from '../constants'
import ResultadoBadge from '../components/ResultadoBadge'
import Progreso from '../components/Progreso'
import ChecklistEquipo from '../components/ChecklistEquipo'
import Confirmar from '../components/Confirmar'

const hoyISO = () => new Date().toISOString().slice(0, 10)

export default function MantenimientoDetalle() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data, loading, error, reload } = useApi<any>(id ? `/mantenimientos/${id}` : null)
  const { data: destinos } = useApi<string[]>('/mantenimientos/destinos')
  const { data: proveedores } = useApi<any[]>('/proveedores')
  const [form, setForm] = useState<any>(null)
  const [aviso, setAviso] = useState('')
  const [err, setErr] = useState('')
  const [abrirEnvio, setAbrirEnvio] = useState(false)
  const [mostrarCostos, setMostrarCostos] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [cambios, setCambios] = useState(false)
  const [confirmarBorrado, setConfirmarBorrado] = useState(false)

  const envioRef = useRef<HTMLDivElement>(null)
  const destinoRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!data) return
    setForm({
      fecha: data.fecha ? String(data.fecha).slice(0, 10) : hoyISO(),
      titulo: data.titulo ?? '',
      tipoMantenimiento: data.tipoMantenimiento ?? 'MANTENIMIENTO',
      proveedorId: data.proveedorId ?? '',
      fechaTerminacion: data.fechaTerminacion
        ? String(data.fechaTerminacion).slice(0, 10)
        : '',
      garantia: Boolean(data.garantia),
      trabajoRealizado: data.trabajoRealizado ?? '',
      pendiente: data.pendiente ?? '',
      solucion: data.solucion ?? '',
      tareas: Array.isArray(data.tareas) ? data.tareas : [],
      estadoAntes: data.estadoAntes ?? '',
      estadoDespues: data.estadoDespues ?? '',
      checklistAntes: data.checklistAntes ?? {},
      checklistDespues: data.checklistDespues ?? {},
      mantenimientoListo: Boolean(data.mantenimientoListo),
      envioOmitido: Boolean(data.envioOmitido),
      enviadoA: data.enviadoA ?? '',
      motivoEnvio: data.motivoEnvio ?? '',
      medioEnvio: data.medioEnvio ?? '',
      guia: data.guia ?? '',
      responsableEnvio: data.responsableEnvio ?? '',
      receptor: data.receptor ?? '',
      fechaEnvio: data.fechaEnvio ? String(data.fechaEnvio).slice(0, 10) : '',
      fechaEstimadaRetorno: data.fechaEstimadaRetorno
        ? String(data.fechaEstimadaRetorno).slice(0, 10)
        : '',
      fechaRetorno: data.fechaRetorno ? String(data.fechaRetorno).slice(0, 10) : '',
      recibidoPor: data.recibidoPor ?? '',
      condicionAntes: data.condicionAntes ?? '',
      condicionDespues: data.condicionDespues ?? '',
      notasEnvio: data.notasEnvio ?? '',
      notasRetorno: data.notasRetorno ?? '',
      costoManoObra: String(data.costoManoObra ?? 0),
      costoRepuestos: String(data.costoRepuestos ?? 0),
      costoEnvio: String(data.costoEnvio ?? 0),
      notas: data.notas ?? '',
    })
    setCambios(false)
  }, [data])

  useEffect(() => {
    function avisarSalida(e: BeforeUnloadEvent) {
      if (!cambios) return
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', avisarSalida)
    return () => window.removeEventListener('beforeunload', avisarSalida)
  }, [cambios])

  function set(campo: string, valor: any) {
    setForm((prev: any) => ({ ...prev, [campo]: valor }))
    setCambios(true)
  }

  function alternarTarea(tarea: string) {
    setForm((prev: any) => {
      const actuales: string[] = prev.tareas ?? []
      return {
        ...prev,
        tareas: actuales.includes(tarea)
          ? actuales.filter((t: string) => t !== tarea)
          : [...actuales, tarea],
      }
    })
    setCambios(true)
  }

  function marcarItem(campo: 'checklistAntes' | 'checklistDespues', item: string, valor: string) {
    setForm((prev: any) => {
      const checklist = { ...prev[campo] }
      if (valor) checklist[item] = valor
      else delete checklist[item]
      return { ...prev, [campo]: checklist }
    })
    setCambios(true)
  }

  function todoBien(campo: 'checklistAntes' | 'checklistDespues', estado: 'estadoAntes' | 'estadoDespues') {
    setForm((prev: any) => ({
      ...prev,
      [estado]: 'BUENO',
      [campo]: Object.fromEntries(CHECKLIST_EQUIPO.map((item) => [item, 'BIEN'])),
    }))
    setCambios(true)
  }

  function avisar(texto: string) {
    setAviso(texto)
    setErr('')
    window.setTimeout(() => setAviso(''), 2500)
  }

  async function ejecutar(accion: () => Promise<any>, mensaje: string) {
    if (guardando) return false
    setGuardando(true)
    try {
      await accion()
      avisar(mensaje)
      reload()
      return true
    } catch (e: any) {
      setErr(e.message)
      return false
    } finally {
      setGuardando(false)
    }
  }

  function guardarFormulario(extra: any = {}) {
    return api(`/mantenimientos/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        ...form,
        ...extra,
        fechaEnvio: form.fechaEnvio || null,
        fechaEstimadaRetorno: form.fechaEstimadaRetorno || null,
        fechaRetorno: form.fechaRetorno || null,
        costoManoObra: Number(form.costoManoObra || 0),
        costoRepuestos: Number(form.costoRepuestos || 0),
        costoEnvio: Number(form.costoEnvio || 0),
      }),
    })
  }

  function guardar() {
    ejecutar(guardarFormulario, 'Cambios guardados')
  }

  function terminarMantenimiento() {
    const sinTareas = (form.tareas?.length ?? 0) === 0
    const sinCondicion =
      Object.keys(form.checklistAntes ?? {}).length === 0 && !String(form.estadoAntes ?? '').trim()
    const sinTexto =
      !String(form.notas ?? '').trim() &&
      !String(form.trabajoRealizado ?? '').trim() &&
      !String(form.solucion ?? '').trim()
    if (sinTareas && sinCondicion && sinTexto) {
      if (!window.confirm('No marcaste tareas ni condición. ¿Terminar el mantenimiento de todos modos?')) {
        return
      }
    }
    ejecutar(async () => {
      set('mantenimientoListo', true)
      return guardarFormulario({ mantenimientoListo: true })
    }, 'Mantenimiento terminado')
  }

  function guardarEnvio() {
    if (!String(form.enviadoA ?? '').trim()) {
      setErr('Escribe a dónde se envió el equipo.')
      return
    }
    if (!form.fechaEnvio) {
      setErr('Indica la fecha de envío.')
      return
    }
    ejecutar(guardarFormulario, 'Envío guardado')
  }

  function marcarRevision() {
    ejecutar(async () => {
      await guardarFormulario()
      return api(`/mantenimientos/${id}/revision`, { method: 'POST' })
    }, 'Revisión marcada')
  }

  function marcarResultado(resultado: string) {
    if (resultado === data.resultado) return
    if (!data.mantenimientoListo && resultado !== 'EN_PROCESO') {
      avisar('Primero termina el mantenimiento')
      return
    }
    ejecutar(async () => {
      await guardarFormulario()
      return api(`/mantenimientos/${id}/resultado`, {
        method: 'POST',
        body: JSON.stringify({ resultado }),
      })
    }, resultado === 'EN_PROCESO' ? 'Mantenimiento reabierto' : 'Resultado actualizado')
  }

  function irAEnvio() {
    if (!data.mantenimientoListo) {
      avisar('Primero termina el mantenimiento')
      return
    }
    setAbrirEnvio(true)
    if (!form.fechaEnvio) set('fechaEnvio', hoyISO())
    window.setTimeout(() => {
      envioRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      destinoRef.current?.focus()
    }, 120)
  }

  function omitirEnvio() {
    ejecutar(async () => {
      set('envioOmitido', true)
      return guardarFormulario({ envioOmitido: true })
    }, 'Sin envío externo')
  }

  function deshacerOmision() {
    ejecutar(async () => {
      set('envioOmitido', false)
      return guardarFormulario({ envioOmitido: false })
    }, 'Puedes agregar el envío')
  }

  async function quitarEnvio() {
    if (!window.confirm('¿Quitar todos los datos del envío externo?')) return
    try {
      await api(`/mantenimientos/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          enviadoA: null,
          motivoEnvio: null,
          medioEnvio: null,
          guia: null,
          responsableEnvio: null,
          receptor: null,
          fechaEnvio: null,
          fechaEstimadaRetorno: null,
          fechaRetorno: null,
          recibidoPor: null,
          notasEnvio: null,
          notasRetorno: null,
          envioOmitido: false,
        }),
      })
      setAbrirEnvio(false)
      avisar('Envío eliminado')
      reload()
    } catch (e: any) {
      setErr(e.message)
    }
  }

  async function eliminar() {
    setGuardando(true)
    try {
      await api(`/mantenimientos/${id}`, { method: 'DELETE' })
      navigate(`/equipos/${data.equipoId}`)
    } catch (e: any) {
      setErr(e.message)
      setGuardando(false)
      setConfirmarBorrado(false)
    }
  }

  if (loading && !data) return <div className="empty">Cargando mantenimiento…</div>
  if (error) return <div className="alert">{error}</div>
  if (!data || !form) return null

  const total =
    Number(form.costoManoObra || 0) +
    Number(form.costoRepuestos || 0) +
    Number(form.costoEnvio || 0)

  const listo = Boolean(data.mantenimientoListo)
  const enviado = Boolean(data.fechaEnvio)
  const devuelto = Boolean(data.fechaRetorno)
  const cerrado = data.resultado !== 'EN_PROCESO'
  const omitido = Boolean(data.envioOmitido)
  const fuera = Boolean(data.resultado === 'EN_PROCESO' && enviado && !devuelto)

  // El envío es opcional: solo se ofrece cuando el mantenimiento ya terminó.
  const verFormularioEnvio = listo && (abrirEnvio || enviado)
  const mostrarEntrega = listo && (enviado || omitido)
  const puedeCostos = cerrado || devuelto || (listo && omitido && !enviado)
  const hayCostos =
    Number(form.costoManoObra || 0) > 0 ||
    Number(form.costoRepuestos || 0) > 0 ||
    Number(form.costoEnvio || 0) > 0
  const verCostos = (puedeCostos && (mostrarCostos || hayCostos)) || hayCostos

  const siguiente = !listo
    ? 'Marca las tareas y cómo llegó el equipo. Después pulsa “Terminar mantenimiento”.'
    : !enviado && !omitido
      ? 'Indica si el equipo salió a un taller externo. Si no salió, elige “No se envió”.'
      : enviado && !devuelto
        ? 'El equipo está fuera del taller. Cuando regrese, registra la fecha y cómo volvió.'
        : !cerrado
          ? 'Marca el resultado: resuelto o sin solución.'
          : 'Mantenimiento cerrado. Si hubo gastos, agrégalos en Costos.'

  return (
    <>
      <div className="page-head">
        <div>
          <div className="crumbs">
            <Link to="/equipos">Equipos</Link> <span>/</span>{' '}
            <Link to={`/equipos/${data.equipoId}`}>{data.equipo.numeroSerie}</Link> <span>/</span>{' '}
            <span>Mantenimiento</span>
          </div>
          <h1>
            {data.equipo.tipo}
            {data.equipo.marca ? ` · ${data.equipo.marca}` : ''}
            {data.equipo.modelo ? ` ${data.equipo.modelo}` : ''}
          </h1>
          <p className="sub">
            Serie {data.equipo.numeroSerie} · {fecha(data.fecha)} · {diasDesde(data.fecha)} días
          </p>
        </div>
        <div className="head-actions">
          {fuera && <span className="badge badge-FUERA">Fuera del taller</span>}
          <ResultadoBadge resultado={data.resultado} />
          {cambios && <span className="chip chip-aviso">Sin guardar</span>}
        </div>
      </div>

      {aviso && <div className="toast">{aviso}</div>}
      {err && <div className="alert">{err}</div>}

      <section className="panel">
        <div className={`siguiente-paso ${cerrado ? 'completo' : ''}`}>
          <span className="siguiente-marca">{cerrado ? '✓' : '→'}</span>
          <span className="siguiente-texto">{siguiente}</span>
        </div>

        <Progreso
          fecha={data.fecha}
          fechaRevision={data.fechaRevision}
          fechaCierre={data.fechaCierre}
          resultado={data.resultado}
          enviado={enviado}
          fuera={fuera}
          fechaEnvio={data.fechaEnvio}
          fechaRetorno={data.fechaRetorno}
          puedeEnviar={listo}
          onRevision={marcarRevision}
          onEnviar={irAEnvio}
          onResultado={marcarResultado}
        />
      </section>

      <div className="detail-grid">
        <div className="stack-lg">
          <section className="panel">
            <div className="panel-head">
              <h2>Datos del mantenimiento</h2>
              <span className="muted small">Tipo, proveedor y fechas</span>
            </div>
            <div className="form-grid">
              <div className="field">
                <label>Tipo</label>
                <select
                  value={form.tipoMantenimiento}
                  onChange={(e) => set('tipoMantenimiento', e.target.value)}
                >
                  {TIPOS_MANTENIMIENTO.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Título</label>
                <input
                  value={form.titulo}
                  onChange={(e) => set('titulo', e.target.value)}
                  placeholder="Ej. Mantenimiento preventivo"
                />
              </div>
              <div className="field">
                <label>Proveedor</label>
                <select
                  value={form.proveedorId}
                  onChange={(e) => set('proveedorId', e.target.value)}
                >
                  <option value="">—</option>
                  {(proveedores ?? []).map((p: any) => (
                    <option key={p.id} value={p.id}>
                      {p.nombre}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Fecha de terminación</label>
                <input
                  type="date"
                  value={form.fechaTerminacion}
                  onChange={(e) => set('fechaTerminacion', e.target.value)}
                />
              </div>
              <div className="field">
                <label>Garantía</label>
                <label className="casilla">
                  <input
                    type="checkbox"
                    checked={Boolean(form.garantia)}
                    onChange={(e) => set('garantia', e.target.checked)}
                  />
                  <span>Cubierto por garantía</span>
                </label>
              </div>
            </div>
            <div className="panel-acciones">
              <button className="btn btn-primary btn-sm" onClick={guardar} disabled={guardando}>
                Guardar datos
              </button>
              <span className="hint">Se guarda junto con el resto del mantenimiento.</span>
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2>¿Qué se hizo?</h2>
              {listo && <span className="chip chip-active">Mantenimiento terminado ✓</span>}
            </div>

            <div className="field">
              <label>Fecha del mantenimiento</label>
              <input
                type="date"
                value={form.fecha}
                onChange={(e) => set('fecha', e.target.value)}
                className="w-date"
              />
            </div>

            <div className="field">
              <label>
                Tareas realizadas
                <span className="contador">{(form.tareas ?? []).length} marcadas</span>
              </label>
              <div className="chips-lista">
                {TAREAS_MANTENIMIENTO.map((tarea) => {
                  const activo = (form.tareas ?? []).includes(tarea)
                  return (
                    <button
                      key={tarea}
                      type="button"
                      className={`chip ${activo ? 'chip-active' : ''}`}
                      onClick={() => alternarTarea(tarea)}
                    >
                      {tarea}
                    </button>
                  )
                })}
              </div>
              <p className="hint">Toca las tareas que se hicieron. Lo demás va en Notas.</p>
            </div>

            <div className="field">
              <label>Notas / observaciones</label>
              <textarea
                rows={3}
                value={form.notas}
                onChange={(e) => set('notas', e.target.value)}
                placeholder="Piezas, acuerdos, pendientes o cualquier detalle que no esté en las listas"
              />
            </div>

            <div className="panel-acciones">
              <button
                className={`btn ${listo ? 'btn-primary' : 'btn-ghost'}`}
                onClick={guardar}
                disabled={guardando}
              >
                {guardando ? 'Guardando…' : 'Guardar cambios'}
              </button>
              {!listo && (
                <button className="btn btn-primary" onClick={terminarMantenimiento} disabled={guardando}>
                  Terminar mantenimiento
                </button>
              )}
              {!listo && <span className="hint">Después decides si se envió a externo.</span>}
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2>¿Cómo llegó el equipo?</h2>
              <span className="muted small">Marca cada componente con un clic.</span>
            </div>

            <ChecklistEquipo
              titulo="Condición al recibirlo"
              estado={form.estadoAntes}
              onEstado={(valor) => set('estadoAntes', valor)}
              checklist={form.checklistAntes ?? {}}
              onItem={(item, valor) => marcarItem('checklistAntes', item, valor)}
              observaciones={form.condicionAntes}
              onObservaciones={(valor) => set('condicionAntes', valor)}
              onTodoBien={() => todoBien('checklistAntes', 'estadoAntes')}
            />

            <div className="panel-acciones">
              <button className="btn btn-ghost" onClick={guardar} disabled={guardando}>
                {guardando ? 'Guardando…' : 'Guardar condición'}
              </button>
            </div>
          </section>
        </div>

        <div className="stack-lg">
          {listo && !enviado && !omitido && !abrirEnvio && (
            <section className="panel panel-opcional">
              <h2>Envío a externo</h2>
              <p className="muted small">
                Solo si el equipo tuvo que salir del taller. Si no, puedes continuar sin enviarlo.
              </p>
              <div className="panel-acciones">
                <button className="btn btn-primary" onClick={() => { setAbrirEnvio(true); if (!form.fechaEnvio) set('fechaEnvio', hoyISO()) }} disabled={guardando}>
                  Sí, se envió
                </button>
                <button className="btn btn-ghost" onClick={omitirEnvio} disabled={guardando}>
                  No se envió
                </button>
              </div>
            </section>
          )}

          {omitido && !enviado && (
            <section className="panel">
              <div className="panel-head">
                <div>
                  <h2>Sin envío externo</h2>
                  <span className="muted small">Se trabajó solo en el taller.</span>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={deshacerOmision}>
                  Sí se envió
                </button>
              </div>
            </section>
          )}

          {verFormularioEnvio && (
            <section className="panel" ref={envioRef}>
              <div className="panel-head">
                <div>
                  <h2>Envío a externo</h2>
                  <span className="muted small">Datos de la salida del equipo.</span>
                </div>
                <div className="row-tight">
                  {enviado && (
                    <button className="btn btn-ghost btn-sm danger" onClick={quitarEnvio}>
                      Quitar envío
                    </button>
                  )}
                </div>
              </div>

              <div className="field">
                <label>Dónde se envió</label>
                <input
                  ref={destinoRef}
                  list="destinos-externos"
                  value={form.enviadoA}
                  onChange={(e) => set('enviadoA', e.target.value)}
                  placeholder="Taller, laboratorio o proveedor"
                />
                <datalist id="destinos-externos">
                  {(destinos ?? []).map((d) => (
                    <option key={d} value={d} />
                  ))}
                </datalist>
              </div>

              <div className="grid-2">
                <div className="field">
                  <label>Motivo del envío</label>
                  <select
                    value={form.motivoEnvio}
                    onChange={(e) => set('motivoEnvio', e.target.value)}
                  >
                    <option value="">Sin especificar</option>
                    {MOTIVOS_ENVIO.map((m) => (
                      <option key={m}>{m}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Cómo se envió</label>
                  <select
                    value={form.medioEnvio}
                    onChange={(e) => set('medioEnvio', e.target.value)}
                  >
                    <option value="">Sin especificar</option>
                    {MEDIOS_ENVIO.map((m) => (
                      <option key={m}>{m}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid-2">
                <div className="field">
                  <label>Fecha de envío</label>
                  <input
                    type="date"
                    value={form.fechaEnvio}
                    onChange={(e) => set('fechaEnvio', e.target.value)}
                  />
                </div>
                <div className="field">
                  <label>Regreso estimado</label>
                  <input
                    type="date"
                    min={form.fechaEnvio || undefined}
                    value={form.fechaEstimadaRetorno}
                    onChange={(e) => set('fechaEstimadaRetorno', e.target.value)}
                  />
                </div>
              </div>

              <div className="grid-2">
                <div className="field">
                  <label>Número de guía</label>
                  <input
                    value={form.guia}
                    onChange={(e) => set('guia', e.target.value)}
                    placeholder="Opcional"
                  />
                </div>
                <div className="field">
                  <label>Lo llevó</label>
                  <input
                    value={form.responsableEnvio}
                    onChange={(e) => set('responsableEnvio', e.target.value)}
                    placeholder="Quién lo envió"
                  />
                </div>
              </div>

              <div className="field">
                <label>Quién lo recibe allá</label>
                <div className="input-con-boton">
                  <input
                    value={form.receptor}
                    onChange={(e) => set('receptor', e.target.value)}
                    placeholder="Persona o área en el taller externo"
                  />
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => set('receptor', form.receptor === 'N/A' ? '' : 'N/A')}
                  >
                    N/A
                  </button>
                </div>
                <p className="hint">Usa N/A si no sabes quién lo tiene.</p>
              </div>

              <div className="field">
                <label>Notas del envío</label>
                <textarea
                  rows={2}
                  value={form.notasEnvio}
                  onChange={(e) => set('notasEnvio', e.target.value)}
                  placeholder="Instrucciones, acuerdos, presupuesto…"
                />
              </div>

              <div className="panel-acciones">
                <button
                  className={`btn ${enviado ? 'btn-ghost' : 'btn-primary'}`}
                  onClick={enviado ? guardar : guardarEnvio}
                  disabled={guardando}
                >
                  {guardando
                    ? 'Guardando…'
                    : enviado
                      ? 'Guardar cambios del envío'
                      : 'Guardar envío'}
                </button>
                {!enviado && <span className="hint">Al guardar se habilita el regreso.</span>}
              </div>
            </section>
          )}

          {mostrarEntrega && (
            <section className="panel">
              <div className="panel-head">
                <div>
                  <h2>{enviado ? 'Regreso del externo' : 'Condición al entregar'}</h2>
                  <span className="muted small">
                    {enviado ? 'Se habilita después de guardar el envío.' : 'Checklist final del equipo.'}
                  </span>
                </div>
              </div>

              {enviado && (
                <div className="grid-2">
                  <div className="field">
                    <label>Fecha de regreso</label>
                    <input
                      type="date"
                      min={form.fechaEnvio || undefined}
                      value={form.fechaRetorno}
                      onChange={(e) => set('fechaRetorno', e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label>Recibido por</label>
                    <input
                      value={form.recibidoPor}
                      onChange={(e) => set('recibidoPor', e.target.value)}
                      placeholder="Quién lo recibió"
                    />
                  </div>
                </div>
              )}

              <ChecklistEquipo
                titulo={enviado ? 'Cómo regresó' : 'Cómo se entregó'}
                estado={form.estadoDespues}
                onEstado={(valor) => set('estadoDespues', valor)}
                checklist={form.checklistDespues ?? {}}
                onItem={(item, valor) => marcarItem('checklistDespues', item, valor)}
                observaciones={form.condicionDespues}
                onObservaciones={(valor) => set('condicionDespues', valor)}
                onTodoBien={() => todoBien('checklistDespues', 'estadoDespues')}
              />

              <div className="field">
                <label>Notas del {enviado ? 'retorno' : 'cierre'}</label>
                <textarea
                  rows={2}
                  value={form.notasRetorno}
                  onChange={(e) => set('notasRetorno', e.target.value)}
                  placeholder="Qué se reparó, qué quedó pendiente…"
                />
              </div>

              <div className="panel-acciones">
                <button className="btn btn-primary" onClick={guardar} disabled={guardando}>
                  {guardando
                    ? 'Guardando…'
                    : enviado
                      ? 'Guardar regreso'
                      : 'Guardar condición final'}
                </button>
              </div>
            </section>
          )}

          {puedeCostos && !verCostos && (
            <section className="panel panel-opcional">
              <div className="panel-head">
                <div>
                  <h2>Costos</h2>
                  <span className="muted small">Opcional. Agrégalos solo si hubo gasto.</span>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={() => setMostrarCostos(true)}>
                  Agregar costos
                </button>
              </div>
            </section>
          )}

          {verCostos && (
            <section className="panel">
              <div className="panel-head">
                <h2>Costos</h2>
                <span className="muted small">Opcional.</span>
              </div>

              <div className="costos-grid">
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
                  <label>Repuestos</label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={form.costoRepuestos}
                    onChange={(e) => set('costoRepuestos', e.target.value)}
                  />
                </div>
                {enviado && (
                  <div className="field">
                    <label>Costo del envío</label>
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      value={form.costoEnvio}
                      onChange={(e) => set('costoEnvio', e.target.value)}
                    />
                  </div>
                )}
              </div>

              <dl className="data-list">
                <dt>Total</dt>
                <dd className="right total-value">{money(total)}</dd>
              </dl>

              <div className="panel-acciones">
                <button className="btn btn-primary" onClick={guardar} disabled={guardando}>
                  {guardando ? 'Guardando…' : 'Guardar costos'}
                </button>
              </div>
            </section>
          )}

          <section className="panel">
            <h2>Equipo</h2>
            <dl className="data-list">
              <dt>Número de serie</dt>
              <dd className="mono">{data.equipo.numeroSerie}</dd>
              <dt>Tipo</dt>
              <dd>{data.equipo.tipo}</dd>
              <dt>Marca / modelo</dt>
              <dd>
                {[data.equipo.marca, data.equipo.modelo].filter(Boolean).join(' ') || '—'}
              </dd>
            </dl>
            <Link to={`/equipos/${data.equipoId}`} className="btn btn-ghost w-full mt">
              Ver historial del equipo
            </Link>
          </section>
        </div>
      </div>

      <div className="zona-peligro">
        <span>¿Necesitas borrar este registro?</span>
        <button className="enlace-peligro" onClick={() => setConfirmarBorrado(true)}>
          Eliminar mantenimiento…
        </button>
      </div>

      <Confirmar
        abierto={confirmarBorrado}
        titulo="¿Eliminar este mantenimiento?"
        mensaje="Se borrarán las tareas, la condición del equipo, el envío, el regreso y los costos de este registro. No se puede deshacer."
        textoConfirmar="Sí, eliminar mantenimiento"
        ocupado={guardando}
        onCancelar={() => setConfirmarBorrado(false)}
        onConfirmar={eliminar}
      />
    </>
  )
}
