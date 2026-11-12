import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'
import {
  ACCESORIOS,
  CHECKLIST_BASE,
  OPCIONES_CHECKLIST,
  PRIORIDADES,
  TIPOS_EQUIPO,
  TIPOS_FALLA,
} from '../constants'
import EstadoBadge from '../components/EstadoBadge'

const checklistInicial = () =>
  Object.fromEntries(CHECKLIST_BASE.map((item) => [item, 'Bueno'])) as Record<string, string>

export default function NuevoTicket() {
  const navigate = useNavigate()
  const [sn, setSn] = useState('')
  const [lookup, setLookup] = useState<any>(null)
  const [buscando, setBuscando] = useState(false)

  const [marca, setMarca] = useState('')
  const [modelo, setModelo] = useState('')
  const [tipo, setTipo] = useState('Laptop')
  const [clienteNombre, setClienteNombre] = useState('')
  const [clienteTelefono, setClienteTelefono] = useState('')
  const [problema, setProblema] = useState('')
  const [prioridad, setPrioridad] = useState('NORMAL')
  const [tecnico, setTecnico] = useState('')
  const [fechaPromesa, setFechaPromesa] = useState('')
  const [tipoFalla, setTipoFalla] = useState('')
  const [accesorios, setAccesorios] = useState<string[]>(['Cargador'])
  const [checklist, setChecklist] = useState<Record<string, string>>(checklistInicial())
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')

  async function buscarEquipo() {
    const serie = sn.trim()
    if (!serie) return
    setBuscando(true)
    setError('')
    try {
      const encontrado = await api<any>(`/equipos/lookup?sn=${encodeURIComponent(serie)}`)
      setLookup(encontrado)
      if (encontrado) {
        setMarca(encontrado.marca)
        setModelo(encontrado.modelo)
        setTipo(encontrado.tipo)
        if (encontrado.cliente) {
          setClienteNombre(encontrado.cliente.nombre)
          setClienteTelefono(encontrado.cliente.telefono ?? '')
        }
      }
    } catch (e: any) {
      setError(e.message)
    } finally {
      setBuscando(false)
    }
  }

  function alternarAccesorio(nombre: string) {
    setAccesorios((prev) =>
      prev.includes(nombre) ? prev.filter((a) => a !== nombre) : [...prev, nombre],
    )
  }

  async function guardar(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setGuardando(true)
    try {
      const ticket = await api<any>('/tickets', {
        method: 'POST',
        body: JSON.stringify({
          numeroSerie: sn.trim(),
          marca,
          modelo,
          tipo,
          clienteId: lookup?.clienteId ?? undefined,
          clienteNombre: lookup?.cliente ? '' : clienteNombre,
          clienteTelefono,
          problemaReportado: problema,
          prioridad,
          tecnico,
          tipoFalla: tipoFalla || null,
          fechaPromesa: fechaPromesa || null,
          accesorios,
          checklist: CHECKLIST_BASE.map((item) => ({ item, antes: checklist[item], despues: '' })),
        }),
      })
      navigate(`/tickets/${ticket.id}`)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setGuardando(false)
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Nuevo ticket</h1>
          <p className="sub">Registra el equipo, lo que dice el usuario y el estado en que llegó.</p>
        </div>
      </div>

      {error && <div className="alert">{error}</div>}

      <form onSubmit={guardar} className="form-layout">
        <section className="panel">
          <h2>1. Equipo</h2>
          <div className="field">
            <label>Número de serie *</label>
            <div className="row">
              <input
                value={sn}
                onChange={(e) => {
                  setSn(e.target.value)
                  setLookup(null)
                }}
                onBlur={buscarEquipo}
                placeholder="Ej. HP-PAV-8842"
                required
              />
              <button type="button" className="btn btn-ghost" onClick={buscarEquipo} disabled={buscando}>
                {buscando ? 'Buscando…' : 'Buscar'}
              </button>
            </div>
            <p className="hint">
              Si el equipo ya existe, se reutiliza su historial. Si es nuevo, completa marca y modelo.
            </p>
          </div>

          {lookup && (
            <div className="info-box">
              <div className="spread">
                <div>
                  <div className="strong">
                    Equipo existente: {lookup.marca} {lookup.modelo}
                  </div>
                  <div className="muted small">
                    {lookup.tipo} · {lookup._count?.tickets ?? 0} ingreso(s) anterior(es)
                    {lookup.cliente ? ` · Cliente: ${lookup.cliente.nombre}` : ''}
                  </div>
                </div>
                <span className="badge badge-info">Ya registrado</span>
              </div>
              {lookup.tickets?.length > 0 && (
                <div className="stack mt">
                  {lookup.tickets.map((t: any) => (
                    <div key={t.id} className="mini-row">
                      <span className="mono small">{t.numero}</span>
                      <EstadoBadge estado={t.estado} />
                      <span className="muted small truncate">{t.problemaReportado}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="grid-2">
            <div className="field">
              <label>Marca *</label>
              <input value={marca} onChange={(e) => setMarca(e.target.value)} required placeholder="HP, Dell, Lenovo…" />
            </div>
            <div className="field">
              <label>Modelo *</label>
              <input value={modelo} onChange={(e) => setModelo(e.target.value)} required placeholder="Pavilion 15" />
            </div>
            <div className="field">
              <label>Tipo de equipo</label>
              <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
                {TIPOS_EQUIPO.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Fecha prometida de entrega</label>
              <input type="date" value={fechaPromesa} onChange={(e) => setFechaPromesa(e.target.value)} />
            </div>
          </div>
        </section>

        <section className="panel">
          <h2>2. Cliente</h2>
          <div className="grid-2">
            <div className="field">
              <label>Nombre</label>
              <input
                value={clienteNombre}
                onChange={(e) => setClienteNombre(e.target.value)}
                placeholder="Nombre completo o empresa"
                disabled={Boolean(lookup?.cliente)}
              />
            </div>
            <div className="field">
              <label>Teléfono</label>
              <input
                value={clienteTelefono}
                onChange={(e) => setClienteTelefono(e.target.value)}
                placeholder="8888-0000"
                disabled={Boolean(lookup?.cliente)}
              />
            </div>
          </div>
          {lookup?.cliente && (
            <p className="hint">Este equipo ya está asociado a {lookup.cliente.nombre}.</p>
          )}
        </section>

        <section className="panel">
          <h2>3. Falla reportada por el usuario</h2>
          <div className="field">
            <label>¿Qué dice el usuario que le pasa? *</label>
            <textarea
              value={problema}
              onChange={(e) => setProblema(e.target.value)}
              rows={3}
              required
              placeholder="Ej. No enciende desde que se fue la luz, huele a quemado…"
            />
          </div>
          <div className="grid-2">
            <div className="field">
              <label>Tipo de falla (para reportes)</label>
              <select value={tipoFalla} onChange={(e) => setTipoFalla(e.target.value)}>
                <option value="">Sin clasificar</option>
                {TIPOS_FALLA.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Prioridad</label>
              <select value={prioridad} onChange={(e) => setPrioridad(e.target.value)}>
                {PRIORIDADES.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Técnico asignado</label>
              <input value={tecnico} onChange={(e) => setTecnico(e.target.value)} placeholder="Nombre" />
            </div>
          </div>
        </section>

        <section className="panel">
          <h2>4. Estado en que llegó</h2>
          <div className="field">
            <label>Accesorios entregados</label>
            <div className="chips">
              {ACCESORIOS.map((a) => (
                <button
                  type="button"
                  key={a}
                  className={`chip ${accesorios.includes(a) ? 'chip-active' : ''}`}
                  onClick={() => alternarAccesorio(a)}
                >
                  {a}
                </button>
              ))}
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Componente</th>
                  <th>Estado al recibir</th>
                </tr>
              </thead>
              <tbody>
                {CHECKLIST_BASE.map((item) => (
                  <tr key={item}>
                    <td>{item}</td>
                    <td>
                      <select
                        value={checklist[item]}
                        onChange={(e) => setChecklist((prev) => ({ ...prev, [item]: e.target.value }))}
                      >
                        {OPCIONES_CHECKLIST.map((op) => (
                          <option key={op}>{op}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="hint">
            El checklist de salida se completa en el ticket cuando el equipo se repara.
          </p>
        </section>

        <div className="form-actions">
          <button type="button" className="btn btn-ghost" onClick={() => navigate(-1)}>
            Cancelar
          </button>
          <button type="submit" className="btn btn-primary" disabled={guardando}>
            {guardando ? 'Guardando…' : 'Crear ticket'}
          </button>
        </div>
      </form>
    </>
  )
}
