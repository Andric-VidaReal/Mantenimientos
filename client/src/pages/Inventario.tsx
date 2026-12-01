import RecursoPage from '../components/RecursoPage'
import { fecha, money } from '../api'

const CATEGORIAS = { optionsFrom: '/categorias' } as const
const EMPRESAS = { optionsFrom: '/empresas' } as const
const PROVEEDORES = { optionsFrom: '/proveedores' } as const
const LOCALIZACIONES = { optionsFrom: '/localizaciones' } as const

export function Licencias() {
  return (
    <RecursoPage
      titulo="Licencias"
      subtitulo="Software con asientos, clave de producto y vencimiento."
      endpoint="/licencias"
      singular="licencia"
      columnas={[
        { label: 'Licencia', render: (f) => <strong>{f.nombre}</strong> },
        { label: 'Categoría', render: (f) => f.categoria?.nombre ?? '—' },
        { label: 'Fabricante', render: (f) => f.fabricante?.nombre ?? '—' },
        { label: 'Asientos', render: (f) => f.asientos, right: true },
        { label: 'Vence', render: (f) => (f.vencimiento ? fecha(f.vencimiento) : '—') },
        { label: 'Costo', render: (f) => money(f.costo), right: true },
      ]}
      campos={[
        { name: 'nombre', label: 'Nombre', required: true, placeholder: 'Adobe Creative Cloud' },
        { name: 'categoriaId', label: 'Categoría', type: 'select', ...CATEGORIAS },
        { name: 'fabricanteId', label: 'Fabricante', type: 'select', optionsFrom: '/fabricantes' },
        { name: 'proveedorId', label: 'Proveedor', type: 'select', ...PROVEEDORES },
        { name: 'empresaId', label: 'Empresa', type: 'select', ...EMPRESAS },
        { name: 'asientos', label: 'Asientos', type: 'number', defaultValue: 1 },
        { name: 'vencimiento', label: 'Vencimiento', type: 'date' },
        { name: 'costo', label: 'Costo', type: 'number' },
        { name: 'claveProducto', label: 'Clave de producto', full: true },
        { name: 'nombreRegistro', label: 'Registrado a nombre de' },
        { name: 'emailRegistro', label: 'Registrado a correo', type: 'email' },
        { name: 'notas', label: 'Notas', type: 'textarea', full: true },
      ]}
    />
  )
}

export function Accesorios() {
  return (
    <RecursoPage
      titulo="Accesorios"
      subtitulo="Artículos que se prestan y regresan: adaptadores, teclados, mouse."
      endpoint="/accesorios"
      singular="accesorio"
      columnas={[
        { label: 'Accesorio', render: (f) => <strong>{f.nombre}</strong> },
        { label: 'Categoría', render: (f) => f.categoria?.nombre ?? '—' },
        { label: 'Modelo', render: (f) => f.modeloNumero || '—' },
        { label: 'Localización', render: (f) => f.localizacion?.nombre ?? '—' },
        { label: 'Total', render: (f) => f.cantidad, right: true },
        { label: 'Mínimo', render: (f) => f.minimo, right: true },
        { label: 'Costo', render: (f) => money(f.costo), right: true },
      ]}
      campos={[
        { name: 'nombre', label: 'Nombre', required: true },
        { name: 'categoriaId', label: 'Categoría', type: 'select', ...CATEGORIAS },
        { name: 'modeloNumero', label: 'N.º de modelo' },
        { name: 'localizacionId', label: 'Localización', type: 'select', ...LOCALIZACIONES },
        { name: 'empresaId', label: 'Empresa', type: 'select', ...EMPRESAS },
        { name: 'proveedorId', label: 'Proveedor', type: 'select', ...PROVEEDORES },
        { name: 'cantidad', label: 'Cantidad total', type: 'number', defaultValue: 0 },
        { name: 'minimo', label: 'Cantidad mínima', type: 'number', defaultValue: 0 },
        { name: 'costo', label: 'Costo', type: 'number' },
        { name: 'numeroOrden', label: 'N.º de orden' },
        { name: 'fechaCompra', label: 'Fecha de compra', type: 'date' },
        { name: 'notas', label: 'Notas', type: 'textarea', full: true },
      ]}
    />
  )
}

export function Consumibles() {
  return (
    <RecursoPage
      titulo="Consumibles"
      subtitulo="Existencias que se gastan: tóner, papel, cables."
      endpoint="/consumibles"
      singular="consumible"
      columnas={[
        { label: 'Consumible', render: (f) => <strong>{f.nombre}</strong> },
        { label: 'Categoría', render: (f) => f.categoria?.nombre ?? '—' },
        { label: 'Localización', render: (f) => f.localizacion?.nombre ?? '—' },
        { label: 'Existencia', render: (f) => f.cantidad, right: true },
        { label: 'Mínimo', render: (f) => f.minimo, right: true },
        { label: 'Costo', render: (f) => money(f.costo), right: true },
      ]}
      campos={[
        { name: 'nombre', label: 'Nombre', required: true },
        { name: 'categoriaId', label: 'Categoría', type: 'select', ...CATEGORIAS },
        { name: 'localizacionId', label: 'Localización', type: 'select', ...LOCALIZACIONES },
        { name: 'empresaId', label: 'Empresa', type: 'select', ...EMPRESAS },
        { name: 'proveedorId', label: 'Proveedor', type: 'select', ...PROVEEDORES },
        { name: 'cantidad', label: 'Existencia', type: 'number', defaultValue: 0 },
        { name: 'minimo', label: 'Mínimo', type: 'number', defaultValue: 0 },
        { name: 'costo', label: 'Costo', type: 'number' },
        { name: 'numeroItem', label: 'N.º de artículo' },
        { name: 'notas', label: 'Notas', type: 'textarea', full: true },
      ]}
    />
  )
}

export function Componentes() {
  return (
    <RecursoPage
      titulo="Componentes"
      subtitulo="Piezas con número de serie propio: RAM, discos, cargadores."
      endpoint="/componentes"
      singular="componente"
      columnas={[
        { label: 'Componente', render: (f) => <strong>{f.nombre}</strong> },
        { label: 'N.º de serie', render: (f) => <span className="mono">{f.numeroSerie || '—'}</span> },
        { label: 'Categoría', render: (f) => f.categoria?.nombre ?? '—' },
        { label: 'Localización', render: (f) => f.localizacion?.nombre ?? '—' },
        { label: 'Total', render: (f) => f.cantidad, right: true },
        { label: 'Restante', render: (f) => f.cantidad, right: true },
      ]}
      campos={[
        { name: 'nombre', label: 'Nombre', required: true },
        { name: 'numeroSerie', label: 'N.º de serie' },
        { name: 'categoriaId', label: 'Categoría', type: 'select', ...CATEGORIAS },
        { name: 'localizacionId', label: 'Localización', type: 'select', ...LOCALIZACIONES },
        { name: 'empresaId', label: 'Empresa', type: 'select', ...EMPRESAS },
        { name: 'proveedorId', label: 'Proveedor', type: 'select', ...PROVEEDORES },
        { name: 'cantidad', label: 'Cantidad total', type: 'number', defaultValue: 0 },
        { name: 'minimo', label: 'Cantidad mínima', type: 'number', defaultValue: 0 },
        { name: 'costo', label: 'Costo', type: 'number' },
        { name: 'numeroOrden', label: 'N.º de orden' },
        { name: 'fechaCompra', label: 'Fecha de compra', type: 'date' },
        { name: 'notas', label: 'Notas', type: 'textarea', full: true },
      ]}
    />
  )
}
