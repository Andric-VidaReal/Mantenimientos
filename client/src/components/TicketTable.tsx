import { Link } from 'react-router-dom'
import type { Ticket } from '../types'
import { diasDesde, fecha, money } from '../api'
import EstadoBadge from './EstadoBadge'

export default function TicketTable({ items, compact }: { items: Ticket[]; compact?: boolean }) {
  if (!items?.length) {
    return <div className="empty">No hay tickets que coincidan con la búsqueda.</div>
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Ticket</th>
            <th>Equipo</th>
            {!compact && <th>Cliente</th>}
            <th>Estado</th>
            <th>Ingreso</th>
            <th className="right">Días</th>
            {!compact && <th className="right">Total</th>}
          </tr>
        </thead>
        <tbody>
          {items.map((t) => (
            <tr key={t.id}>
              <td>
                <Link className="link-strong" to={`/tickets/${t.id}`}>
                  {t.numero}
                </Link>
                <div className="muted small">{t.prioridad}</div>
              </td>
              <td>
                <div className="strong">
                  {t.equipo.marca} {t.equipo.modelo}
                </div>
                <div className="muted small mono">{t.equipo.numeroSerie}</div>
              </td>
              {!compact && <td>{t.cliente?.nombre ?? <span className="muted">Sin cliente</span>}</td>}
              <td>
                <EstadoBadge estado={t.estado} />
              </td>
              <td title={fecha(t.fechaIngreso)}>{fecha(t.fechaIngreso)}</td>
              <td className="right">{t.estado === 'ENTREGADO' && t.fechaEntrega ? '—' : diasDesde(t.fechaIngreso)}</td>
              {!compact && <td className="right">{money(t.total)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
