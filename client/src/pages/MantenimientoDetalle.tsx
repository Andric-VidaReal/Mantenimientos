import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api, diasDesde, fecha, money } from '../api'
import { useApi } from '../hooks'
import ResultadoBadge from '../components/ResultadoBadge'
import Progreso from '../components/Progreso'

const hoyISO = () => new Date().toISOString().slice(0, 10)

export default function MantenimientoDetalle() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data, loading, error, reload } = useApi<any>(id ? `/mantenimientos/${id}` : null)
  const [form, setForm] = useState<any>(null)
  const [aviso, setAviso] = useState('')
  const [err, setErr] = useState('')

  const envioRef = useRef<HTMLDivElement>(null)
  const destinoRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!data) return
    setForm({
      fecha: data.fecha ? String(data.fecha).slice(0, 10) : hoyISO(),
      trabajoRealizado: data.trabajoRealizado ?? '',
      pendiente: data.pendiente ?? '',
      solucion: data.solucion ?? '',
      enviadoA: data.enviadoA ?? '',
      fechaEnvio: data.fechaEnvio ? String(data.fechaEnvio).slice(0, 10) : '',
      fechaRetorno: data.fechaRetorno ? String(data.fechaRetorno).slice(0, 10) : '',
      condicionAntes: data.condicionAntes ?? '',
      condicionDespues: data.condicionDespues ?? '',
      costoManoObra: String(data.costoManoObra ?? 0),
      costoRepuestos: String(data.costoRepuestos ?? 0),
      costoEnvio: String(data.costoEnvio ?? 0),
      notas: data.notas ?? '',
    })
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

  function guardarFormulario() {
    return api(`/mantenimientos/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        ...form,
        fechaEnvio: form.fechaEnvio || null,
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

  function marcarResultado(resultado: string) {
    if (resultado === data.resultado) return
    ejecutar(async () => {
      await guardarFormulario()
      return api(`/mantenimientos/${id}/resultado`, {
        method: 'POST',
        body: JSON.stringify({ resultado }),
      })
    }, 'Resultado actualizado')
  }

  function irAEnvio() {
    if (!form.fechaEnvio) set('fechaEnvio', hoyISO())
    envioRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    window.setTimeout(() => destinoRef.current?.focus(), 350)
  }

  async function eliminar() {
    if (!window.confirm('¿Eliminar este mantenimiento? No se puede deshacer.')) return
    try {
      await api(`/mantenimientos/${id}`, { method: 'DELETE' })
      navigate(`/equipos/${data.equipoId}`)
    } catch (e: any) {
      setErr(e.message)
    }
  }

  if (loading && !data) return <div className="empty">Cargando mantenimiento…</div>
  if (error) return <div className="alert">{error}</div>
  if (!data || !form) return null

  const total =
    Number(form.costoManoObra || 0) +
    Number(form.costoRepuestos || 0) +
    Number(form.costoEnvio || 0)

  const enviado = Boolean(data.fechaEnvio)
  const fuera = Boolean(
    data.resultado === 'EN_PROCESO' && data.fechaEnvio && !data.fechaRetorno,
  )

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
          <button className="btn btn-primary" onClick={guardar}>
            Guardar cambios
          </button>
        </div>
      </div>

      {aviso && <div className="toast">{aviso}</div>}
      {err && <div className="alert">{err}</div>}

      <section className="panel">
        <Progreso
          fecha={data.fecha}
          resultado={data.resultado}
          enviado={enviado}
          fuera={fuera}
          fechaEnvio={data.fechaEnvio}
          onRevision={() => marcarResultado('EN_PROCESO')}
          onEnviar={irAEnvio}
          onResultado={marcarResultado}
        />
      </section>

      <div className="detail-grid">
        <div className="stack-lg">
          <section className="panel">
            <h2>Trabajo realizado</h2>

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
              <label>Qué se le hizo</label>
              <textarea
                rows={4}
                value={form.trabajoRealizado}
                onChange={(e) => set('trabajoRealizado', e.target.value)}
                placeholder="Limpieza, cambio de piezas, pruebas, configuración…"
              />
            </div>

            <div className="field">
              <label>Qué no se le hizo / quedó pendiente</label>
              <textarea
                rows={3}
                value={form.pendiente}
                onChange={(e) => set('pendiente', e.target.value)}
                placeholder="Lo que falta o no se pudo completar"
              />
            </div>

            <div className="field">
              <label>Solución aplicada</label>
              <textarea
                rows={3}
                value={form.solucion}
                onChange={(e) => set('solucion', e.target.value)}
                placeholder="Cómo quedó el equipo o por qué no se pudo resolver"
              />
            </div>

            <div className="field">
              <label>Notas</label>
              <textarea
                rows={2}
                value={form.notas}
                onChange={(e) => set('notas', e.target.value)}
                placeholder="Cualquier detalle adicional"
              />
            </div>
          </section>
        </div>

        <div className="stack-lg">
          <section className="panel" ref={envioRef}>
            <div className="panel-head">
              <div>
                <h2>Envío a externo</h2>
                <span className="muted small">Déjalo vacío si no salió del taller.</span>
              </div>
            </div>

            <div className="field">
              <label>Dónde se envió</label>
              <input
                ref={destinoRef}
                value={form.enviadoA}
                onChange={(e) => set('enviadoA', e.target.value)}
                placeholder="Taller, laboratorio o proveedor"
              />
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
                <label>Fecha de regreso</label>
                <input
                  type="date"
                  value={form.fechaRetorno}
                  onChange={(e) => set('fechaRetorno', e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label>Cómo iba antes de enviarlo</label>
              <textarea
                rows={3}
                value={form.condicionAntes}
                onChange={(e) => set('condicionAntes', e.target.value)}
                placeholder="Estado del equipo al salir"
              />
            </div>

            <div className="field">
              <label>Cómo regresó</label>
              <textarea
                rows={3}
                value={form.condicionDespues}
                onChange={(e) => set('condicionDespues', e.target.value)}
                placeholder="Estado del equipo al volver"
              />
            </div>

            <div className="field">
              <label>Costo del envío</label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={form.costoEnvio}
                onChange={(e) => set('costoEnvio', e.target.value)}
                className="w-small"
              />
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
              <label>Repuestos</label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={form.costoRepuestos}
                onChange={(e) => set('costoRepuestos', e.target.value)}
              />
            </div>
            <dl className="data-list">
              <dt>Envío</dt>
              <dd className="right">{money(Number(form.costoEnvio || 0))}</dd>
              <dt className="total-label">Total</dt>
              <dd className="right total-value">{money(total)}</dd>
            </dl>
            <p className="hint">Recuerda guardar para aplicar los cambios.</p>
          </section>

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

      <div className="form-actions">
        <button className="btn btn-ghost danger" onClick={eliminar}>
          Eliminar mantenimiento
        </button>
      </div>
    </>
  )
}
