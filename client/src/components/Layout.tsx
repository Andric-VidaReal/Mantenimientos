import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'

const SECCIONES: { titulo: string; enlaces: { to: string; label: string; end?: boolean }[] }[] = [
  {
    titulo: 'General',
    enlaces: [{ to: '/', label: 'Panel', end: true }],
  },
  {
    titulo: 'Inventario',
    enlaces: [
      { to: '/equipos', label: 'Equipos' },
      { to: '/licencias', label: 'Licencias' },
      { to: '/accesorios', label: 'Accesorios' },
      { to: '/consumibles', label: 'Consumibles' },
      { to: '/componentes', label: 'Componentes' },
    ],
  },
  {
    titulo: 'Mantenimiento',
    enlaces: [
      { to: '/mantenimientos', label: 'Mantenimientos' },
      { to: '/externos', label: 'Envíos externos' },
    ],
  },
  {
    titulo: 'Personas',
    enlaces: [
      { to: '/usuarios', label: 'Usuarios' },
      { to: '/departamentos', label: 'Departamentos' },
    ],
  },
  {
    titulo: 'Catálogos',
    enlaces: [
      { to: '/localizaciones', label: 'Localizaciones' },
      { to: '/categorias', label: 'Categorías' },
      { to: '/modelos', label: 'Modelos' },
      { to: '/fabricantes', label: 'Fabricantes' },
      { to: '/proveedores', label: 'Proveedores' },
      { to: '/empresas', label: 'Empresas' },
      { to: '/estados', label: 'Estados' },
    ],
  },
]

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
          <div className="brand-mark">VR</div>
          <div>
            <strong>Vida Real</strong>
            <span>Inventario</span>
          </div>
        </div>

        <nav className="nav nav-scroll">
          {SECCIONES.map((seccion) => (
            <div className="nav-grupo-bloque" key={seccion.titulo}>
              <div className="nav-grupo">{seccion.titulo}</div>
              {seccion.enlaces.map((enlace) => (
                <NavLink key={enlace.to} to={enlace.to} end={enlace.end}>
                  {enlace.label}
                </NavLink>
              ))}
            </div>
          ))}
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
              placeholder="Buscar por etiqueta, número de serie, modelo o persona…"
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
