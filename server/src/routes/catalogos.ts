import { crearRouter } from './crud.js'

export const empresasRouter = crearRouter('empresa', {
  texto: ['notas'],
  conteos: { equipos: 'equipo' },
  etiqueta: 'empresa',
})

export const localizacionesRouter = crearRouter('localizacion', {
  texto: ['direccion', 'ciudad', 'provincia', 'pais', 'notas'],
  numero: ['padreId'],
  include: { padre: { select: { id: true, nombre: true } } },
  conteos: { equipos: 'equipo', usuarios: 'usuario' },
  etiqueta: 'localización',
})

export const departamentosRouter = crearRouter('departamento', {
  texto: ['gerente', 'notas'],
  numero: ['localizacionId'],
  include: { localizacion: { select: { id: true, nombre: true } } },
  conteos: { usuarios: 'usuario' },
  etiqueta: 'departamento',
})

export const fabricantesRouter = crearRouter('fabricante', {
  texto: ['url', 'soporteUrl', 'notas'],
  conteos: { modelos: 'modelo' },
  etiqueta: 'fabricante',
})

export const proveedoresRouter = crearRouter('proveedor', {
  texto: ['direccion', 'contacto', 'email', 'telefono', 'notas'],
  conteos: { equipos: 'equipo', mantenimientos: 'mantenimiento' },
  etiqueta: 'proveedor',
})

export const categoriasRouter = crearRouter('categoria', {
  textoRequerido: ['tipo'],
  texto: ['notas'],
  conteos: { equipos: 'equipo', modelos: 'modelo' },
  etiqueta: 'categoría',
})

export const modelosRouter = crearRouter('modelo', {
  texto: ['numeroModelo', 'notas'],
  numero: ['fabricanteId', 'categoriaId', 'eolMeses'],
  include: {
    fabricante: { select: { id: true, nombre: true } },
    categoria: { select: { id: true, nombre: true } },
  },
  conteos: { equipos: 'equipo' },
  etiqueta: 'modelo',
})

export const estadosRouter = crearRouter('estadoEtiqueta', {
  textoRequerido: ['tipo'],
  texto: ['color', 'notas'],
  booleano: ['predeterminado'],
  conteos: { equipos: { modelo: 'equipo', campo: 'estadoId' } },
  etiqueta: 'estado',
})
