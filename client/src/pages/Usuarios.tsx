import RecursoPage from '../components/RecursoPage'

export default function Usuarios() {
  return (
    <RecursoPage
      titulo="Usuarios"
      subtitulo="Personas que usan o reciben equipos."
      endpoint="/usuarios"
      singular="usuario"
      columnas={[
        { label: 'Usuario', render: (f) => <strong>{f.nombre}</strong> },
        { label: 'Nombre de usuario', render: (f) => f.usuario || '—' },
        { label: 'Correo', render: (f) => f.email || '—' },
        { label: 'Puesto', render: (f) => f.puesto || '—' },
        { label: 'Departamento', render: (f) => f.departamento?.nombre ?? '—' },
        { label: 'Localización', render: (f) => f.localizacion?.nombre ?? '—' },
        {
          label: 'Equipos',
          render: (f) => f._count?.equiposAsignados ?? 0,
          right: true,
        },
      ]}
      campos={[
        { name: 'nombre', label: 'Nombre completo', required: true },
        { name: 'usuario', label: 'Nombre de usuario', placeholder: 'Para iniciar sesión' },
        { name: 'email', label: 'Correo', type: 'email' },
        { name: 'puesto', label: 'Puesto' },
        { name: 'telefono', label: 'Teléfono' },
        { name: 'numeroEmpleado', label: 'N.º de empleado' },
        {
          name: 'departamentoId',
          label: 'Departamento',
          type: 'select',
          optionsFrom: '/departamentos',
        },
        {
          name: 'localizacionId',
          label: 'Localización',
          type: 'select',
          optionsFrom: '/localizaciones',
        },
        {
          name: 'responsableId',
          label: 'Responsable',
          type: 'select',
          optionsFrom: '/usuarios',
        },
        {
          name: 'activo',
          label: 'Activo',
          type: 'checkbox',
          defaultValue: true,
          help: 'Puede recibir equipos',
        },
        { name: 'notas', label: 'Notas', type: 'textarea', full: true },
      ]}
    />
  )
}
