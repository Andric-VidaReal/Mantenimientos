import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Tickets from './pages/Tickets'
import NuevoTicket from './pages/NuevoTicket'
import TicketDetalle from './pages/TicketDetalle'
import Equipos from './pages/Equipos'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/tickets" element={<Tickets />} />
        <Route path="/tickets/nuevo" element={<NuevoTicket />} />
        <Route path="/tickets/:id" element={<TicketDetalle />} />
        <Route path="/equipos" element={<Equipos />} />
      </Routes>
    </Layout>
  )
}
