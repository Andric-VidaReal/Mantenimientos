import { Link } from 'react-router-dom'
import { useApi } from '../hooks'
import { fecha, money } from '../api'
import ResultadoBadge from '../components/ResultadoBadge'

export default function Dashboard() {
  const { data, loading, error } = useApi<any>('/dashboard')

  if (loading && !data) return <div className="empty">Cargando panel…</div>
  if (error) return <div className="alert">{error}</div>
  if (!data) return null

  const t = data.totales

  const tarjetas = [
    {
      label: 'Equipos',
      value: t.equipos,
      hint: `${t.mantenimientos} mantenimientos`,
      to: '/equipos',
    },
    {
      label: 'En mantenimiento',
      value: t.enProceso,
      hint: `${t.sinSolucion} sin solución`,
      to: '/mantenimientos',
    },
    {
      label: 'En externo',
      value: t.enExterno,
      hint: 'Fuera del taller ahora',
      to: '/externos?estado=fuera',
    },
    {
      label: 'Costos del mes',
      value: money(t.costoMes),
      hint: `Acumulado ${money(t.costoTotal)}`,
    },
  ]

  const inventario = [
    { label: 'Licencias', value: t.licencias, to: '/licencias' },
    { label: 'Accesorios', value: t.accesorios, to: '/accesorios' },
    { label: 'Consumibles', value: t.consumibles, to: '/consumibles' },
    { label: 'Componentes', value: t.componentes, to: '/componentes' },
    { label: 'Usuarios', value: t.usuarios, to: '/usuarios' },
  ]

  const totalEstados = (data.estados ?? []).reduce(
    (suma: number, e: any) => suma + (e.cantidad ?? 0),
    0,
  )

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Panel</h1>
          <p className="sub">Resumen del inventario y del mantenimiento.</p>
        </div>
        <Link to="/equipos/nuevo" className="btn btn-primary">
          + Nuevo equipo
        </Link>
      </div>

      <section className="grid-cards">
        {tarjetas.map((c) => {
          const contenido = (
            <>
              <div className="label">{c.label}</div>
              <div className="value">{c.value}</div>
              <div className="hint">{c.hint}</div>
            </>
          )
          return c.to ? (
            <Link key={c.label} to={c.to} className="card card-link">
              {contenido}
            </Link>
          ) : (
            <div key={c.label} className="card">
              {contenido}
            </div>
          )
        })}
      </section>

      <div className="panel-grid-2">
        <section className="panel">
          <div className="panel-head">
            <h2>Inventario</h2>
          </div>
          <div className="minilista">
            {inventario.map((i) => (
              <Link key={i.label} to={i.to} className="minilista-fila">
                <span>{i.label}</span>
                <strong>{i.value}</strong>
              </Link>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Equipos por estado</h2>
            <span className="muted small">{totalEstados} en total</span>
          </div>
          {!data.estados?.length ? (
            <div className="empty">
              Sin estados definidos. <Link to="/estados">Crea el primero</Link>.
            </div>
          ) : (
            <div className="barras">
              {data.estados.map((e: any) => {
                const pct = totalEstados ? Math.round((e.cantidad / totalEstados) * 100) : 0
                return (
                  <div className="barra-fila" key={e.id}>
                    <span className="barra-nombre">{e.nombre}</span>
                    <span className="barra-pista">
                      <span
                        className="barra-relleno"
                        style={{ width: `${pct}%`, background: e.color }}
                      />
                    </span>
                    <span className="barra-valor">{e.cantidad}</span>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </div>

      <section className="panel">
        <div className="panel-head">
          <h2>Últimos mantenimientos</h2>
          <Link to="/mantenimientos" className="small">
            Ver todos
          </Link>
        </div>

        {!data.recientes?.length ? (
          <div className="empty">
            Todavía no hay mantenimientos registrados. Empieza registrando un equipo.
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Equipo</th>
                  <th>Categoría</th>
                  <th>Resultado</th>
                  <th className="right">Costo</th>
                </tr>
              </thead>
              <tbody>
                {data.recientes.map((m: any) => (
                  <tr key={m.id}>
                    <td>
                      <Link to={`/mantenimientos/${m.id}`} className="link-strong">
                        {fecha(m.fecha)}
                      </Link>
                    </td>
                    <td>
                      <Link to={`/equipos/${m.equipoId}`} className="link-strong mono">
                        {m.equipo?.etiqueta || m.equipo?.numeroSerie}
                      </Link>
                      <div className="muted small">
                        {[m.equipo?.marca, m.equipo?.modelo].filter(Boolean).join(' ') ||
                          m.equipo?.tipo}
                      </div>
                    </td>
                    <td>{m.equipo?.categoria?.nombre ?? '—'}</td>
                    <td>
                      <ResultadoBadge resultado={m.resultado} />
                    </td>
                    <td className="right">{money(m.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}
