import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Equipos from './pages/Equipos'
import EquipoForm from './pages/EquipoForm'
import EquipoDetalle from './pages/EquipoDetalle'
import Mantenimientos from './pages/Mantenimientos'
import MantenimientoDetalle from './pages/MantenimientoDetalle'
import Externos from './pages/Externos'
import Usuarios from './pages/Usuarios'
import {
  Empresas,
  Localizaciones,
  Departamentos,
  Fabricantes,
  Proveedores,
  Categorias,
  Modelos,
  Estados,
} from './pages/Catalogos'
import { Licencias, Accesorios, Consumibles, Componentes } from './pages/Inventario'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />

        <Route path="/equipos" element={<Equipos />} />
        <Route path="/equipos/nuevo" element={<EquipoForm />} />
        <Route path="/equipos/:id" element={<EquipoDetalle />} />
        <Route path="/equipos/:id/editar" element={<EquipoForm />} />

        <Route path="/mantenimientos" element={<Mantenimientos />} />
        <Route path="/mantenimientos/:id" element={<MantenimientoDetalle />} />
        <Route path="/externos" element={<Externos />} />

        <Route path="/licencias" element={<Licencias />} />
        <Route path="/accesorios" element={<Accesorios />} />
        <Route path="/consumibles" element={<Consumibles />} />
        <Route path="/componentes" element={<Componentes />} />

        <Route path="/usuarios" element={<Usuarios />} />
        <Route path="/departamentos" element={<Departamentos />} />
        <Route path="/localizaciones" element={<Localizaciones />} />
        <Route path="/categorias" element={<Categorias />} />
        <Route path="/modelos" element={<Modelos />} />
        <Route path="/fabricantes" element={<Fabricantes />} />
        <Route path="/proveedores" element={<Proveedores />} />
        <Route path="/empresas" element={<Empresas />} />
        <Route path="/estados" element={<Estados />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}
