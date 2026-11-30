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
      label: 'Equipos registrados',
      value: t.equipos,
      hint: `${t.mantenimientos} mantenimientos en total`,
      to: '/equipos',
    },
    {
      label: 'En mantenimiento',
      value: t.enProceso,
      hint: `${t.sinSolucion} sin solución`,
      to: '/equipos',
    },
    {
      label: 'En externo',
      value: t.enExterno,
      hint: 'Fuera del taller ahora',
      to: '/externos?estado=fuera',
    },
    { label: 'Costos del mes', value: money(t.costoMes), hint: `Acumulado ${money(t.costoTotal)}` },
  ]

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Panel</h1>
          <p className="sub">Resumen del mantenimiento de los equipos.</p>
        </div>
        <Link to="/equipos?nuevo=1" className="btn btn-primary">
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

      <section className="panel">
        <div className="panel-head">
          <h2>Últimos mantenimientos</h2>
          <Link to="/equipos" className="small">
            Ver equipos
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
                        {m.equipo?.numeroSerie}
                      </Link>
                      <div className="muted small">
                        {[m.equipo?.tipo, m.equipo?.marca, m.equipo?.modelo]
                          .filter(Boolean)
                          .join(' · ')}
                      </div>
                    </td>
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
