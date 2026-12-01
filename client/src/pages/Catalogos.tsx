import RecursoPage from '../components/RecursoPage'

const TIPOS_CATEGORIA = [
  { value: 'EQUIPO', label: 'Equipo' },
  { value: 'ACCESORIO', label: 'Accesorio' },
  { value: 'CONSUMIBLE', label: 'Consumible' },
  { value: 'COMPONENTE', label: 'Componente' },
  { value: 'LICENCIA', label: 'Licencia' },
]

const TIPOS_ESTADO = [
  { value: 'DEPLOYABLE', label: 'Desplegable' },
  { value: 'PENDING', label: 'Pendiente' },
  { value: 'UNDEPLOYABLE', label: 'No desplegable' },
  { value: 'ARCHIVED', label: 'Archivado' },
]

function tipoEstado(valor: string) {
  return TIPOS_ESTADO.find((t) => t.value === valor)?.label ?? valor
}

export function Empresas() {
  return (
    <RecursoPage
      titulo="Empresas"
      subtitulo="Personas jurídicas a las que pertenece el inventario."
      endpoint="/empresas"
      singular="empresa"
      columnas={[
        { label: 'Empresa', render: (f) => <strong>{f.nombre}</strong> },
        { label: 'Equipos', render: (f) => f.conteos?.equipos ?? 0, right: true },
        { label: 'Notas', render: (f) => <span className="muted">{f.notas || '—'}</span> },
      ]}
      campos={[
        { name: 'nombre', label: 'Nombre', required: true, placeholder: 'Iglesia Vida Real' },
        { name: 'notas', label: 'Notas', type: 'textarea', full: true },
      ]}
    />
  )
}

export function Localizaciones() {
  return (
    <RecursoPage
      titulo="Localizaciones"
      subtitulo="Sedes, pisos, bodegas y cualquier lugar donde viva un equipo."
      endpoint="/localizaciones"
      singular="localización"
      columnas={[
        { label: 'Localización', render: (f) => <strong>{f.nombre}</strong> },
        { label: 'Depende de', render: (f) => f.padre?.nombre ?? '—' },
        { label: 'Ciudad', render: (f) => f.ciudad || '—' },
        { label: 'Equipos', render: (f) => f.conteos?.equipos ?? 0, right: true },
        { label: 'Usuarios', render: (f) => f.conteos?.usuarios ?? 0, right: true },
      ]}
      campos={[
        { name: 'nombre', label: 'Nombre', required: true, placeholder: 'CCI ZONA 10' },
        { name: 'padreId', label: 'Depende de', type: 'select', optionsFrom: '/localizaciones' },
        { name: 'direccion', label: 'Dirección', full: true },
        { name: 'ciudad', label: 'Ciudad' },
        { name: 'provincia', label: 'Provincia / departamento' },
        { name: 'pais', label: 'País' },
        { name: 'notas', label: 'Notas', type: 'textarea', full: true },
      ]}
    />
  )
}

export function Departamentos() {
  return (
    <RecursoPage
      titulo="Departamentos"
      subtitulo="Áreas de la organización y quién las dirige."
      endpoint="/departamentos"
      singular="departamento"
      columnas={[
        { label: 'Departamento', render: (f) => <strong>{f.nombre}</strong> },
        { label: 'Gerente', render: (f) => f.gerente || '—' },
        { label: 'Localización', render: (f) => f.localizacion?.nombre ?? '—' },
        { label: 'Usuarios', render: (f) => f.conteos?.usuarios ?? 0, right: true },
      ]}
      campos={[
        { name: 'nombre', label: 'Nombre', required: true },
        { name: 'gerente', label: 'Gerente / encargado' },
        { name: 'localizacionId', label: 'Localización', type: 'select', optionsFrom: '/localizaciones' },
        { name: 'notas', label: 'Notas', type: 'textarea', full: true },
      ]}
    />
  )
}

export function Fabricantes() {
  return (
    <RecursoPage
      titulo="Fabricantes"
      subtitulo="Marcas que fabrican los equipos: Apple, Dell, HP…"
      endpoint="/fabricantes"
      singular="fabricante"
      columnas={[
        { label: 'Fabricante', render: (f) => <strong>{f.nombre}</strong> },
        {
          label: 'Sitio',
          render: (f) =>
            f.url ? (
              <a href={f.url} target="_blank" rel="noreferrer">
                {f.url.replace(/^https?:\/\//, '')}
              </a>
            ) : (
              '—'
            ),
        },
        { label: 'Modelos', render: (f) => f.conteos?.modelos ?? 0, right: true },
      ]}
      campos={[
        { name: 'nombre', label: 'Nombre', required: true, placeholder: 'Apple' },
        { name: 'url', label: 'Sitio web', placeholder: 'https://…' },
        { name: 'soporteUrl', label: 'Sitio de soporte', placeholder: 'https://…' },
        { name: 'notas', label: 'Notas', type: 'textarea', full: true },
      ]}
    />
  )
}

export function Proveedores() {
  return (
    <RecursoPage
      titulo="Proveedores"
      subtitulo="Tiendas, talleres y servicios donde se compra o repara."
      endpoint="/proveedores"
      singular="proveedor"
      columnas={[
        { label: 'Proveedor', render: (f) => <strong>{f.nombre}</strong> },
        { label: 'Contacto', render: (f) => f.contacto || '—' },
        { label: 'Teléfono', render: (f) => f.telefono || '—' },
        { label: 'Correo', render: (f) => f.email || '—' },
        { label: 'Equipos', render: (f) => f.conteos?.equipos ?? 0, right: true },
        {
          label: 'Mant.',
          render: (f) => f.conteos?.mantenimientos ?? 0,
          right: true,
        },
      ]}
      campos={[
        { name: 'nombre', label: 'Nombre', required: true },
        { name: 'contacto', label: 'Persona de contacto' },
        { name: 'telefono', label: 'Teléfono' },
        { name: 'email', label: 'Correo', type: 'email' },
        { name: 'direccion', label: 'Dirección', full: true },
        { name: 'notas', label: 'Notas', type: 'textarea', full: true },
      ]}
    />
  )
}

export function Categorias() {
  return (
    <RecursoPage
      titulo="Categorías"
      subtitulo="Clasifican equipos, accesorios, consumibles, componentes y licencias."
      endpoint="/categorias"
      singular="categoría"
      columnas={[
        { label: 'Categoría', render: (f) => <strong>{f.nombre}</strong> },
        {
          label: 'Tipo',
          render: (f) =>
            TIPOS_CATEGORIA.find((t) => t.value === f.tipo)?.label ?? f.tipo,
        },
        { label: 'Equipos', render: (f) => f.conteos?.equipos ?? 0, right: true },
        { label: 'Modelos', render: (f) => f.conteos?.modelos ?? 0, right: true },
      ]}
      campos={[
        { name: 'nombre', label: 'Nombre', required: true, placeholder: 'Laptop' },
        {
          name: 'tipo',
          label: 'Tipo',
          type: 'select',
          options: TIPOS_CATEGORIA,
          defaultValue: 'EQUIPO',
          required: true,
        },
        { name: 'notas', label: 'Notas', type: 'textarea', full: true },
      ]}
    />
  )
}

export function Modelos() {
  return (
    <RecursoPage
      titulo="Modelos"
      subtitulo="Modelo concreto de un fabricante. Es lo que se elige al dar de alta un equipo."
      endpoint="/modelos"
      singular="modelo"
      columnas={[
        { label: 'Modelo', render: (f) => <strong>{f.nombre}</strong> },
        { label: 'Fabricante', render: (f) => f.fabricante?.nombre ?? '—' },
        { label: 'Categoría', render: (f) => f.categoria?.nombre ?? '—' },
        { label: 'N.º modelo', render: (f) => f.numeroModelo || '—' },
        { label: 'Equipos', render: (f) => f.conteos?.equipos ?? 0, right: true },
      ]}
      campos={[
        { name: 'nombre', label: 'Nombre del modelo', required: true, placeholder: 'Latitude 5440' },
        { name: 'fabricanteId', label: 'Fabricante', type: 'select', optionsFrom: '/fabricantes' },
        { name: 'categoriaId', label: 'Categoría', type: 'select', optionsFrom: '/categorias' },
        { name: 'numeroModelo', label: 'N.º de modelo' },
        { name: 'eolMeses', label: 'Vida útil (meses)', type: 'number', help: 'Opcional' },
        { name: 'notas', label: 'Notas', type: 'textarea', full: true },
      ]}
    />
  )
}

export function Estados() {
  return (
    <RecursoPage
      titulo="Estados"
      subtitulo="Etiquetas de estado de los equipos. Una debe ser la predeterminada."
      endpoint="/estados"
      singular="estado"
      columnas={[
        {
          label: 'Estado',
          render: (f) => (
            <span className="estado-nombre">
              <span className="punto-color" style={{ background: f.color || '#98a2b3' }} />
              <strong>{f.nombre}</strong>
            </span>
          ),
        },
        { label: 'Tipo', render: (f) => tipoEstado(f.tipo) },
        {
          label: 'Predeterminado',
          render: (f) => (f.predeterminado ? <span className="tag">Sí</span> : '—'),
        },
        { label: 'Equipos', render: (f) => f.conteos?.equipos ?? 0, right: true },
      ]}
      campos={[
        { name: 'nombre', label: 'Nombre', required: true, placeholder: 'Disponible' },
        {
          name: 'tipo',
          label: 'Tipo',
          type: 'select',
          options: TIPOS_ESTADO,
          defaultValue: 'DEPLOYABLE',
          required: true,
        },
        { name: 'color', label: 'Color', defaultValue: '#4caf50', placeholder: '#4caf50' },
        {
          name: 'predeterminado',
          label: 'Predeterminado',
          type: 'checkbox',
          help: 'Usar este estado al crear un equipo',
        },
        { name: 'notas', label: 'Notas', type: 'textarea', full: true },
      ]}
    />
  )
}
