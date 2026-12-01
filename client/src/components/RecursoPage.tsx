import { useEffect, useMemo, useState } from 'react'
import { api } from '../api'
import Confirmar from './Confirmar'

export type CampoForm = {
  name: string
  label: string
  type?: 'text' | 'email' | 'number' | 'date' | 'textarea' | 'select' | 'checkbox'
  options?: { value: string; label: string }[]
  /** Endpoint del que se cargan las opciones (catálogos). */
  optionsFrom?: string
  optionLabel?: (fila: any) => string
  required?: boolean
  placeholder?: string
  help?: string
  full?: boolean
  defaultValue?: string | number | boolean
}

export type ColumnaTabla = {
  label: string
  render: (fila: any) => React.ReactNode
  right?: boolean
}

type Props = {
  titulo: string
  subtitulo?: string
  endpoint: string
  singular: string
  columnas: ColumnaTabla[]
  campos: CampoForm[]
  vacio?: string
  permiteBorrar?: boolean
  nota?: string
}

function textoDe(fila: any) {
  return Object.entries(fila)
    .filter(([clave, valor]) => typeof valor === 'string' || typeof valor === 'number')
    .filter(([clave]) => !/Id$|createdAt|updatedAt/.test(clave))
    .map(([, valor]) => String(valor))
    .join(' ')
    .toLowerCase()
}

/** Tabla + formulario modal reutilizable para cualquier catálogo o inventario. */
export default function RecursoPage({
  titulo,
  subtitulo,
  endpoint,
  singular,
  columnas,
  campos,
  vacio,
  permiteBorrar = true,
  nota,
}: Props) {
  const [filas, setFilas] = useState<any[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')

  const [abierto, setAbierto] = useState(false)
  const [editando, setEditando] = useState<any | null>(null)
  const [form, setForm] = useState<Record<string, any>>({})
  const [errForm, setErrForm] = useState('')
  const [guardando, setGuardando] = useState(false)

  const [confirmar, setConfirmar] = useState(false)
  const [borrando, setBorrando] = useState(false)

  const [opciones, setOpciones] = useState<Record<string, any[]>>({})
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let vivo = true
    setCargando(true)
    api<any[]>(endpoint)
      .then((data) => vivo && (setFilas(data), setError('')))
      .catch((e: Error) => vivo && setError(e.message))
      .finally(() => vivo && setCargando(false))
    return () => {
      vivo = false
    }
  }, [endpoint, tick])

  const camposConOpciones = useMemo(
    () => campos.filter((c) => c.optionsFrom),
    [campos],
  )

  useEffect(() => {
    let vivo = true
    Promise.all(
      camposConOpciones.map(async (campo) => {
        try {
          const data = await api<any[]>(campo.optionsFrom!)
          return [campo.name, data] as const
        } catch {
          return [campo.name, []] as const
        }
      }),
    ).then((pares) => {
      if (vivo) setOpciones(Object.fromEntries(pares))
    })
    return () => {
      vivo = false
    }
  }, [camposConOpciones])

  const filtradas = useMemo(() => {
    const texto = q.trim().toLowerCase()
    if (!texto) return filas
    return filas.filter((f) => textoDe(f).includes(texto))
  }, [filas, q])

  function valoresIniciales() {
    const base: Record<string, any> = {}
    for (const campo of campos) base[campo.name] = campo.defaultValue ?? ''
    return base
  }

  function abrirNuevo() {
    setEditando(null)
    setForm(valoresIniciales())
    setErrForm('')
    setAbierto(true)
  }

  function abrirEditar(fila: any) {
    setEditando(fila)
    const base: Record<string, any> = {}
    for (const campo of campos) {
      const valor = fila[campo.name]
      if (campo.type === 'checkbox') base[campo.name] = Boolean(valor)
      else if (campo.type === 'date')
        base[campo.name] = valor ? String(valor).slice(0, 10) : ''
      else base[campo.name] = valor ?? ''
    }
    setForm(base)
    setErrForm('')
    setAbierto(true)
  }

  async function guardar(e: React.FormEvent) {
    e.preventDefault()

    for (const campo of campos) {
      if (campo.required && !String(form[campo.name] ?? '').trim()) {
        setErrForm(`Falta: ${campo.label}`)
        return
      }
    }

    const payload: Record<string, any> = {}
    for (const campo of campos) {
      const valor = form[campo.name]
      if (campo.type === 'checkbox') payload[campo.name] = Boolean(valor)
      else if (campo.type === 'number')
        payload[campo.name] = valor === '' || valor === null ? null : Number(valor)
      else payload[campo.name] = valor === '' || valor === undefined ? null : valor
    }

    setGuardando(true)
    setErrForm('')
    try {
      if (editando) {
        await api(`${endpoint}/${editando.id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        })
      } else {
        await api(endpoint, { method: 'POST', body: JSON.stringify(payload) })
      }
      setAbierto(false)
      setTick((t) => t + 1)
    } catch (err: any) {
      setErrForm(err.message)
    } finally {
      setGuardando(false)
    }
  }

  async function eliminar() {
    if (!editando) return
    setBorrando(true)
    try {
      await api(`${endpoint}/${editando.id}`, { method: 'DELETE' })
      setConfirmar(false)
      setAbierto(false)
      setTick((t) => t + 1)
    } catch (err: any) {
      setErrForm(err.message)
      setConfirmar(false)
    } finally {
      setBorrando(false)
    }
  }

  function opcionesDe(campo: CampoForm) {
    if (campo.options) return campo.options
    const datos = opciones[campo.name] ?? []
    return datos.map((fila) => ({
      value: String(fila.id),
      label: campo.optionLabel ? campo.optionLabel(fila) : fila.nombre,
    }))
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{titulo}</h1>
          {subtitulo && <p className="sub">{subtitulo}</p>}
        </div>
        <button className="btn btn-primary" onClick={abrirNuevo}>
          + Nuevo
        </button>
      </div>

      <div className="toolbar">
        <div className="search inline">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={`Filtrar ${titulo.toLowerCase()}…`}
          />
          {q && (
            <button className="btn btn-ghost" type="button" onClick={() => setQ('')}>
              Limpiar
            </button>
          )}
        </div>
        <span className="muted small">
          {filtradas.length} de {filas.length}
        </span>
      </div>

      {error && <div className="alert">{error}</div>}

      <section className="panel">
        {cargando && !filas.length ? (
          <div className="empty">Cargando…</div>
        ) : !filtradas.length ? (
          <div className="empty">
            {q ? `Sin resultados para “${q}”.` : vacio ?? `Todavía no hay ${titulo.toLowerCase()}.`}
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {columnas.map((col) => (
                    <th key={col.label} className={col.right ? 'right' : undefined}>
                      {col.label}
                    </th>
                  ))}
                  <th />
                </tr>
              </thead>
              <tbody>
                {filtradas.map((fila) => (
                  <tr key={fila.id}>
                    {columnas.map((col) => (
                      <td key={col.label} className={col.right ? 'right' : undefined}>
                        {col.render(fila)}
                      </td>
                    ))}
                    <td className="right">
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => abrirEditar(fila)}
                      >
                        Editar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {nota && <p className="hint">{nota}</p>}

      {abierto && (
        <div className="modal-fondo" onClick={() => setAbierto(false)}>
          <div
            className="modal modal-ancho"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-cabeza">
              <h3>
                {editando ? `Editar ${singular}` : `Nuevo ${singular}`}
              </h3>
              <button
                type="button"
                className="cerrar"
                aria-label="Cerrar"
                onClick={() => setAbierto(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={guardar}>
              <div className="form-grid">
                {campos.map((campo) => (
                  <div className={campo.full ? 'field field-full' : 'field'} key={campo.name}>
                    <label>
                      {campo.label}
                      {campo.required ? ' *' : ''}
                    </label>

                    {campo.type === 'textarea' ? (
                      <textarea
                        rows={3}
                        value={form[campo.name] ?? ''}
                        onChange={(e) => setForm({ ...form, [campo.name]: e.target.value })}
                        placeholder={campo.placeholder}
                      />
                    ) : campo.type === 'select' ? (
                      <select
                        value={form[campo.name] ?? ''}
                        onChange={(e) => setForm({ ...form, [campo.name]: e.target.value })}
                      >
                        <option value="">—</option>
                        {opcionesDe(campo).map((op) => (
                          <option key={op.value} value={op.value}>
                            {op.label}
                          </option>
                        ))}
                      </select>
                    ) : campo.type === 'checkbox' ? (
                      <label className="casilla">
                        <input
                          type="checkbox"
                          checked={Boolean(form[campo.name])}
                          onChange={(e) => setForm({ ...form, [campo.name]: e.target.checked })}
                        />
                        <span>{campo.help ?? 'Sí'}</span>
                      </label>
                    ) : (
                      <input
                        type={campo.type === 'number' ? 'number' : campo.type === 'date' ? 'date' : campo.type === 'email' ? 'email' : 'text'}
                        value={form[campo.name] ?? ''}
                        onChange={(e) => setForm({ ...form, [campo.name]: e.target.value })}
                        placeholder={campo.placeholder}
                      />
                    )}

                    {campo.help && campo.type !== 'checkbox' && (
                      <span className="campo-ayuda">{campo.help}</span>
                    )}
                  </div>
                ))}
              </div>

              {errForm && <div className="alert">{errForm}</div>}

              <div className="modal-pie">
                {editando && permiteBorrar ? (
                  <button
                    type="button"
                    className="enlace-peligro"
                    onClick={() => setConfirmar(true)}
                  >
                    Eliminar…
                  </button>
                ) : (
                  <span />
                )}
                <div className="modal-acciones">
                  <button type="button" className="btn btn-ghost" onClick={() => setAbierto(false)}>
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={guardando}>
                    {guardando ? 'Guardando…' : 'Guardar'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      <Confirmar
        abierto={confirmar}
        titulo={`¿Eliminar ${singular}?`}
        mensaje={`Se eliminará “${editando?.nombre ?? ''}”. Esta acción no se puede deshacer.`}
        textoConfirmar="Sí, eliminar"
        ocupado={borrando}
        onCancelar={() => setConfirmar(false)}
        onConfirmar={eliminar}
      />
    </>
  )
}
