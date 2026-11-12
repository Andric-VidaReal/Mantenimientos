import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useApi } from '../hooks'
import TicketTable from '../components/TicketTable'
import { ESTADOS_UI } from '../constants'
import type { Ticket } from '../types'

export default function Tickets() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const estado = params.get('estado') ?? ''
  const page = Math.max(1, Number(params.get('page') ?? 1))
  const [texto, setTexto] = useState(q)

  const query = new URLSearchParams()
  if (q) query.set('q', q)
  if (estado) query.set('estado', estado)
  query.set('page', String(page))
  query.set('take', '25')

  const { data, loading, error } = useApi<any>(`/tickets?${query.toString()}`)

  function actualizar(cambios: Record<string, string>) {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(cambios)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    if (!('page' in cambios)) next.delete('page')
    setParams(next)
  }

  function buscar(e: React.FormEvent) {
    e.preventDefault()
    actualizar({ q: texto.trim() })
  }

  const filtros = [
    { value: '', label: 'Todos' },
    { value: 'ABIERTO', label: 'Abiertos' },
    ...ESTADOS_UI.filter((e) => e.value !== 'ENTREGADO'),
    { value: 'ENTREGADO', label: 'Entregados' },
  ]

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Tickets</h1>
          <p className="sub">
            {data ? `${data.total} resultado${data.total === 1 ? '' : 's'}` : 'Buscando…'}
            {q && (
              <>
                {' '}
                para <strong>“{q}”</strong>
              </>
            )}
          </p>
        </div>
        <Link to="/tickets/nuevo" className="btn btn-primary">
          + Nuevo ticket
        </Link>
      </div>

      <div className="toolbar">
        <form className="search inline" onSubmit={buscar}>
          <input
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Buscar por ticket, serie, cliente, falla…"
          />
          <button className="btn btn-ghost" type="submit">
            Buscar
          </button>
        </form>
        <div className="chips">
          {filtros.map((f) => (
            <button
              key={f.value}
              className={`chip ${estado === f.value ? 'chip-active' : ''}`}
              onClick={() => actualizar({ estado: f.value })}
              type="button"
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="alert">{error}</div>}
      {loading && !data ? (
        <div className="empty">Cargando tickets…</div>
      ) : (
        <section className="panel">
          <TicketTable items={(data?.items ?? []) as Ticket[]} />
        </section>
      )}

      {data && data.pages > 1 && (
        <div className="pager">
          <button
            className="btn btn-ghost"
            disabled={page <= 1}
            onClick={() => actualizar({ page: String(page - 1) })}
          >
            ← Anterior
          </button>
          <span className="muted small">
            Página {data.page} de {data.pages}
          </span>
          <button
            className="btn btn-ghost"
            disabled={page >= data.pages}
            onClick={() => actualizar({ page: String(page + 1) })}
          >
            Siguiente →
          </button>
        </div>
      )}
    </>
  )
}
