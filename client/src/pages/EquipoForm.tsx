import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api'
import { useApi } from '../hooks'

const VACIO = {
  etiqueta: '',
  numeroSerie: '',
  tipo: '',
  modeloEquipoId: '',
  categoriaId: '',
  estadoId: '',
  empresaId: '',
  localizacionId: '',
  proveedorId: '',
  asignadoUsuarioId: '',
  asignadoLocalizacionId: '',
  fechaCompra: '',
  costoCompra: '',
  numeroOrden: '',
  garantiaMeses: '',
  eolMeses: '',
  os: '',
  ram: '',
  cpu: '',
  gpu: '',
  anio: '',
  almacenamiento: '',
  perfil: '',
  responsable: '',
  activo: true,
  notas: '',
}

const RUTAS = {
  modelos: '/modelos',
  categorias: '/categorias',
  estados: '/estados',
  empresas: '/empresas',
  localizaciones: '/localizaciones',
  proveedores: '/proveedores',
  usuarios: '/usuarios',
}

export default function EquipoForm() {
  const { id } = useParams()
  const editando = Boolean(id)
  const navigate = useNavigate()
  const { data: equipo } = useApi<any>(editando ? `/equipos/${id}` : null)

  const [form, setForm] = useState<any>({ ...VACIO })
  const [opciones, setOpciones] = useState<Record<string, any[]>>({})
  const [err, setErr] = useState('')
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    let vivo = true
    Promise.all(
      Object.entries(RUTAS).map(async ([clave, ruta]) => {
        try {
          return [clave, await api<any[]>(ruta)] as const
        } catch {
          return [clave, []] as const
        }
      }),
    ).then((pares) => {
      if (!vivo) return
      const mapa = Object.fromEntries(pares)
      setOpciones(mapa)

      // Al crear, se usa el estado predeterminado si existe.
      const predeterminado = (mapa.estados ?? []).find((e: any) => e.predeterminado)
      if (predeterminado) {
        setForm((actual: any) => (actual.estadoId ? actual : { ...actual, estadoId: String(predeterminado.id) }))
      }
    })
    return () => {
      vivo = false
    }
  }, [])

  useEffect(() => {
    if (!equipo) return
    setForm({
      etiqueta: equipo.etiqueta ?? '',
      numeroSerie: equipo.numeroSerie ?? '',
      tipo: equipo.tipo ?? '',
      modeloEquipoId: equipo.modeloEquipoId ?? '',
      categoriaId: equipo.categoriaId ?? '',
      estadoId: equipo.estadoId ?? '',
      empresaId: equipo.empresaId ?? '',
      localizacionId: equipo.localizacionId ?? '',
      proveedorId: equipo.proveedorId ?? '',
      asignadoUsuarioId: equipo.asignadoUsuarioId ?? '',
      asignadoLocalizacionId: equipo.asignadoLocalizacionId ?? '',
      fechaCompra: equipo.fechaCompra ? String(equipo.fechaCompra).slice(0, 10) : '',
      costoCompra: equipo.costoCompra ?? '',
      numeroOrden: equipo.numeroOrden ?? '',
      garantiaMeses: equipo.garantiaMeses ?? '',
      eolMeses: equipo.eolMeses ?? '',
      os: equipo.os ?? '',
      ram: equipo.ram ?? '',
      cpu: equipo.cpu ?? '',
      gpu: equipo.gpu ?? '',
      anio: equipo.anio ?? '',
      almacenamiento: equipo.almacenamiento ?? '',
      perfil: equipo.perfil ?? '',
      responsable: equipo.responsable ?? '',
      activo: equipo.activo ?? true,
      notas: equipo.notas ?? '',
    })
  }, [equipo])

  const categorias = useMemo(() => opciones.categorias ?? [], [opciones])

  function set(campo: string, valor: any) {
    setForm((actual: any) => {
      const siguiente = { ...actual, [campo]: valor }

      // Al cambiar la categoría se actualiza el texto heredado "tipo".
      if (campo === 'categoriaId') {
        const categoria = categorias.find((c: any) => String(c.id) === String(valor))
        if (categoria) siguiente.tipo = categoria.nombre
      }

      // Al cambiar el modelo se completan marca/modelo visibles.
      if (campo === 'modeloEquipoId') {
        const modelo = (opciones.modelos ?? []).find((m: any) => String(m.id) === String(valor))
        if (modelo) {
          siguiente.tipo = modelo.categoria?.nombre ?? siguiente.tipo
          if (modelo.categoriaId && !siguiente.categoriaId) {
            siguiente.categoriaId = String(modelo.categoriaId)
          }
        }
      }

      return siguiente
    })
  }

  async function guardar(e: React.FormEvent) {
    e.preventDefault()

    if (!form.etiqueta.trim() && !form.numeroSerie.trim()) {
      setErr('Escribe la etiqueta o el número de serie')
      return
    }

    setGuardando(true)
    setErr('')
    try {
      const nuevo = await api<any>(editando ? `/equipos/${id}` : '/equipos', {
        method: editando ? 'PATCH' : 'POST',
        body: JSON.stringify(form),
      })
      navigate(`/equipos/${nuevo.id ?? id}`)
    } catch (error: any) {
      setErr(error.message)
      setGuardando(false)
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <div className="crumbs">
            <Link to="/equipos">Equipos</Link> <span>/</span>{' '}
            <span>{editando ? 'Editar' : 'Nuevo'}</span>
          </div>
          <h1>{editando ? `Editar ${equipo?.numeroSerie ?? 'equipo'}` : 'Nuevo equipo'}</h1>
          <p className="sub">
            La etiqueta y el número de serie identifican el equipo. El resto se puede completar
            después.
          </p>
        </div>
      </div>

      <form onSubmit={guardar}>
        <section className="panel">
          <div className="panel-head">
            <h2>Identificación</h2>
            <span className="muted small">Al menos uno de los dos es obligatorio</span>
          </div>
          <div className="form-grid">
            <div className="field">
              <label>Etiqueta del activo</label>
              <input
                className="mono"
                value={form.etiqueta}
                onChange={(e) => set('etiqueta', e.target.value)}
                placeholder="Ej. 00592"
              />
            </div>
            <div className="field">
              <label>Número de serie</label>
              <input
                className="mono"
                value={form.numeroSerie}
                onChange={(e) => set('numeroSerie', e.target.value)}
                placeholder="Ej. YFKX9T0315"
              />
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Clasificación y ubicación</h2>
          </div>
          <div className="form-grid">
            <div className="field field-full">
              <label>Modelo</label>
              <select value={form.modeloEquipoId} onChange={(e) => set('modeloEquipoId', e.target.value)}>
                <option value="">—</option>
                {(opciones.modelos ?? []).map((m: any) => (
                  <option key={m.id} value={m.id}>
                    {[m.fabricante?.nombre, m.nombre].filter(Boolean).join(' ')}
                  </option>
                ))}
              </select>
              {!opciones.modelos?.length && (
                <span className="campo-ayuda">
                  No hay modelos. <Link to="/modelos">Crea uno</Link> para clasificar mejor.
                </span>
              )}
            </div>
            <div className="field">
              <label>Categoría</label>
              <select value={form.categoriaId} onChange={(e) => set('categoriaId', e.target.value)}>
                <option value="">—</option>
                {categorias.map((c: any) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Estado</label>
              <select value={form.estadoId} onChange={(e) => set('estadoId', e.target.value)}>
                <option value="">—</option>
                {(opciones.estados ?? []).map((e: any) => (
                  <option key={e.id} value={e.id}>
                    {e.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Empresa</label>
              <select value={form.empresaId} onChange={(e) => set('empresaId', e.target.value)}>
                <option value="">—</option>
                {(opciones.empresas ?? []).map((e: any) => (
                  <option key={e.id} value={e.id}>
                    {e.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Localización</label>
              <select value={form.localizacionId} onChange={(e) => set('localizacionId', e.target.value)}>
                <option value="">—</option>
                {(opciones.localizaciones ?? []).map((l: any) => (
                  <option key={l.id} value={l.id}>
                    {l.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Proveedor</label>
              <select value={form.proveedorId} onChange={(e) => set('proveedorId', e.target.value)}>
                <option value="">—</option>
                {(opciones.proveedores ?? []).map((p: any) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Asignación</h2>
            <span className="muted small">Opcional: a quién o a qué lugar está asignado</span>
          </div>
          <div className="form-grid">
            <div className="field">
              <label>Asignado a usuario</label>
              <select
                value={form.asignadoUsuarioId}
                onChange={(e) => set('asignadoUsuarioId', e.target.value)}
              >
                <option value="">—</option>
                {(opciones.usuarios ?? []).map((u: any) => (
                  <option key={u.id} value={u.id}>
                    {u.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Asignado a localización</label>
              <select
                value={form.asignadoLocalizacionId}
                onChange={(e) => set('asignadoLocalizacionId', e.target.value)}
              >
                <option value="">—</option>
                {(opciones.localizaciones ?? []).map((l: any) => (
                  <option key={l.id} value={l.id}>
                    {l.nombre}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Compra y garantía</h2>
          </div>
          <div className="form-grid">
            <div className="field">
              <label>Fecha de compra</label>
              <input
                type="date"
                value={form.fechaCompra}
                onChange={(e) => set('fechaCompra', e.target.value)}
              />
            </div>
            <div className="field">
              <label>Precio de compra</label>
              <input
                type="number"
                value={form.costoCompra}
                onChange={(e) => set('costoCompra', e.target.value)}
                placeholder="0.00"
              />
            </div>
            <div className="field">
              <label>N.º de orden</label>
              <input value={form.numeroOrden} onChange={(e) => set('numeroOrden', e.target.value)} />
            </div>
            <div className="field">
              <label>Garantía (meses)</label>
              <input
                type="number"
                value={form.garantiaMeses}
                onChange={(e) => set('garantiaMeses', e.target.value)}
              />
            </div>
            <div className="field">
              <label>Vida útil (meses)</label>
              <input
                type="number"
                value={form.eolMeses}
                onChange={(e) => set('eolMeses', e.target.value)}
              />
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Especificaciones</h2>
            <span className="muted small">Los mismos campos personalizados de Snipe-IT</span>
          </div>
          <div className="form-grid">
            <div className="field">
              <label>Sistema operativo</label>
              <input value={form.os} onChange={(e) => set('os', e.target.value)} />
            </div>
            <div className="field">
              <label>RAM</label>
              <input value={form.ram} onChange={(e) => set('ram', e.target.value)} placeholder="8 GB" />
            </div>
            <div className="field">
              <label>CPU</label>
              <input value={form.cpu} onChange={(e) => set('cpu', e.target.value)} placeholder="M2" />
            </div>
            <div className="field">
              <label>GPU</label>
              <input value={form.gpu} onChange={(e) => set('gpu', e.target.value)} />
            </div>
            <div className="field">
              <label>Año</label>
              <input
                type="number"
                value={form.anio}
                onChange={(e) => set('anio', e.target.value)}
                placeholder="2023"
              />
            </div>
            <div className="field">
              <label>Almacenamiento</label>
              <input
                value={form.almacenamiento}
                onChange={(e) => set('almacenamiento', e.target.value)}
                placeholder="256 GB"
              />
            </div>
            <div className="field">
              <label>Perfil</label>
              <input value={form.perfil} onChange={(e) => set('perfil', e.target.value)} />
            </div>
            <div className="field">
              <label>Responsable</label>
              <input value={form.responsable} onChange={(e) => set('responsable', e.target.value)} />
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Notas</h2>
          </div>
          <div className="field">
            <textarea
              rows={3}
              value={form.notas}
              onChange={(e) => set('notas', e.target.value)}
              placeholder="Cualquier detalle fijo del equipo…"
            />
          </div>
          <label className="casilla">
            <input
              type="checkbox"
              checked={Boolean(form.activo)}
              onChange={(e) => set('activo', e.target.checked)}
            />
            <span>Equipo activo</span>
          </label>
        </section>

        {err && <div className="alert">{err}</div>}

        <div className="form-actions">
          <button type="button" className="btn btn-ghost" onClick={() => navigate(-1)}>
            Cancelar
          </button>
          <button type="submit" className="btn btn-primary" disabled={guardando}>
            {guardando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Crear equipo'}
          </button>
        </div>
      </form>
    </>
  )
}
