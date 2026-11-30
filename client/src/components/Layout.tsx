import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { NavLink } from 'react-router-dom'

export default function Layout({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate()
  const [q, setQ] = useState('')

  function buscar(e: React.FormEvent) {
    e.preventDefault()
    const valor = q.trim()
    navigate(valor ? `/equipos?q=${encodeURIComponent(valor)}` : '/equipos')
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">TM</div>
          <div>
            <strong>Taller</strong>
            <span>Mantenimientos</span>
          </div>
        </div>

        <nav className="nav">
          <NavLink to="/" end>
            Panel
          </NavLink>
          <NavLink to="/equipos">Equipos</NavLink>
          <NavLink to="/externos">Externos</NavLink>
        </nav>

        <div className="sidebar-foot">
          <span className="dot" /> Datos guardados en tu equipo
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <form className="search" onSubmit={buscar}>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar por número de serie, marca o modelo…"
              aria-label="Buscar"
            />
            <button type="submit" className="btn btn-ghost">
              Buscar
            </button>
          </form>
        </header>

        <main className="content">{children}</main>
      </div>
    </div>
  )
}
