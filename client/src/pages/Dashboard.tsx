import { Link } from 'react-router-dom'
import { useApi } from '../hooks'
import { money } from '../api'
import EstadoBadge from '../components/EstadoBadge'
import TicketTable from '../components/TicketTable'
import { labelEstado } from '../constants'
import type { Ticket } from '../types'

export default function Dashboard() {
  const { data, loading, error } = useApi<any>('/dashboard')

  if (loading && !data) return <div className="empty">Cargando panel…</div>
  if (error) return <div className="alert">{error}</div>
  if (!data) return null

  const t = data.totales
  const maxEstado = Math.max(...data.porEstado.map((e: any) => e.cantidad), 1)
  const maxIngreso = Math.max(...data.ingresosPorMes.map((m: any) => m.total), 1)

  const tarjetas = [
    { label: 'Tickets abiertos', value: t.abiertos, hint: `${t.tickets} en total`, to: '/tickets?estado=ABIERTO' },
    { label: 'Listos para entregar', value: t.listos, hint: 'Esperando al cliente', to: '/tickets?estado=LISTO' },
    { label: 'Esperando repuesto', value: t.esperandoRepuesto, hint: 'Bloqueados por compras', to: '/tickets?estado=ESPERANDO_REPUESTO' },
    { label: 'En tercero', value: t.enTercero, hint: 'Fuera del taller', to: '/tickets?estado=EN_TERCERO' },
    { label: 'Ingresos del mes', value: money(t.ingresosMes), hint: 'Tickets entregados' },
    { label: 'Promedio de reparación', value: `${t.promedioDias} días`, hint: 'Últimos 90 días' },
    { label: 'Sin retirar +7 días', value: t.sinRetirar, hint: 'Dinero en el mostrador' },
    { label: 'Valor en taller', value: money(t.valorEnTaller), hint: 'Tickets abiertos' },
  ]

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Panel</h1>
          <p className="sub">Resumen del taller y del trabajo pendiente.</p>
        </div>
        <Link to="/tickets/nuevo" className="btn btn-primary">
          + Nuevo ticket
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

      <div className="two-col">
        <section className="panel">
          <div className="panel-head">
            <h2>Ingresos por mes</h2>
            <span className="muted small">Solo tickets entregados</span>
          </div>
          <div className="chart">
            {data.ingresosPorMes.map((m: any) => (
              <div className="chart-col" key={m.mes}>
                <span className="chart-value">{m.total > 0 ? money(m.total) : ''}</span>
                <div className="chart-bar" style={{ height: `${Math.max(3, (m.total / maxIngreso) * 100)}%` }} />
                <span className="chart-label">{m.mes}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Tickets por estado</h2>
          </div>
          <div className="bars">
            {data.porEstado.map((e: any) => (
              <Link className="bar-row" key={e.estado} to={`/tickets?estado=${e.estado}`}>
                <span className="bar-label">{labelEstado(e.estado)}</span>
                <span className="bar-track">
                  <span
                    className={`bar-fill bar-${e.estado}`}
                    style={{ width: `${(e.cantidad / maxEstado) * 100}%` }}
                  />
                </span>
                <span className="bar-count">{e.cantidad}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>

      <div className="two-col">
        <section className="panel">
          <div className="panel-head">
            <h2>Últimos tickets</h2>
            <Link to="/tickets" className="small">
              Ver todos
            </Link>
          </div>
          <TicketTable items={data.recientes as Ticket[]} compact />
        </section>

        <div>
          <section className="panel">
            <div className="panel-head">
              <h2>Equipos reincidentes</h2>
              <span className="muted small">Más de un ingreso</span>
            </div>
            {data.reincidentes.length === 0 ? (
              <div className="empty">Sin reincidencias por ahora.</div>
            ) : (
              <div className="stack">
                {data.reincidentes.map((e: any) => (
                  <Link to={`/tickets?q=${encodeURIComponent(e.numeroSerie)}`} className="list-row" key={e.equipoId}>
                    <div>
                      <div className="strong">
                        {e.marca} {e.modelo}
                      </div>
                      <div className="muted small mono">{e.numeroSerie}</div>
                    </div>
                    <div className="right">
                      <div className="strong">{e.ingresos} ingresos</div>
                      <div className="muted small">
                        {e.ultimoTicket} · <EstadoBadge estado={e.ultimoEstado} />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2>Listos sin retirar</h2>
            </div>
            {data.sinRetirar.length === 0 ? (
              <div className="empty">Ningún equipo lleva más de 7 días listo.</div>
            ) : (
              <div className="stack">
                {data.sinRetirar.map((ticket: any) => (
                  <Link to={`/tickets/${ticket.id}`} className="list-row" key={ticket.id}>
                    <div>
                      <div className="strong">{ticket.numero}</div>
                      <div className="muted small">
                        {ticket.equipo.marca} {ticket.equipo.modelo}
                      </div>
                    </div>
                    <div className="right">
                      <div className="strong">{ticket.diasListo} días</div>
                      <div className="muted small">{ticket.cliente?.nombre ?? 'Sin cliente'}</div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  )
}
