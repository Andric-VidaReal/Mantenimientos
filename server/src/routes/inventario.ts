import { crearRouter } from './crud.js'

/** Licencias de software: asientos, vencimiento y clave de producto. */
export const licenciasRouter = crearRouter('licencia', {
  texto: ['claveProducto', 'emailRegistro', 'nombreRegistro', 'notas'],
  numero: ['categoriaId', 'fabricanteId', 'proveedorId', 'empresaId'],
  fecha: ['vencimiento'],
  include: {
    categoria: { select: { id: true, nombre: true } },
    fabricante: { select: { id: true, nombre: true } },
    proveedor: { select: { id: true, nombre: true } },
    empresa: { select: { id: true, nombre: true } },
  },
  etiqueta: 'licencia',
})

/** Accesorios: cantidades, mínimo y ubicación. */
export const accesoriosRouter = crearRouter('accesorio', {
  texto: ['modeloNumero', 'numeroOrden', 'notas'],
  numero: ['categoriaId', 'localizacionId', 'empresaId', 'proveedorId', 'cantidad', 'minimo'],
  fecha: ['fechaCompra'],
  include: {
    categoria: { select: { id: true, nombre: true } },
    localizacion: { select: { id: true, nombre: true } },
    empresa: { select: { id: true, nombre: true } },
    proveedor: { select: { id: true, nombre: true } },
  },
  etiqueta: 'accesorio',
})

/** Consumibles: existencia que se gasta (tinta, papel, etc.). */
export const consumiblesRouter = crearRouter('consumible', {
  texto: ['numeroItem', 'notas'],
  numero: ['categoriaId', 'localizacionId', 'empresaId', 'proveedorId', 'cantidad', 'minimo'],
  include: {
    categoria: { select: { id: true, nombre: true } },
    localizacion: { select: { id: true, nombre: true } },
    empresa: { select: { id: true, nombre: true } },
    proveedor: { select: { id: true, nombre: true } },
  },
  etiqueta: 'consumible',
})

/** Componentes: piezas con número de serie propio (RAM, discos, cargadores). */
export const componentesRouter = crearRouter('componente', {
  texto: ['numeroSerie', 'numeroOrden', 'notas'],
  numero: ['categoriaId', 'localizacionId', 'empresaId', 'proveedorId', 'cantidad', 'minimo'],
  fecha: ['fechaCompra'],
  include: {
    categoria: { select: { id: true, nombre: true } },
    localizacion: { select: { id: true, nombre: true } },
    empresa: { select: { id: true, nombre: true } },
    proveedor: { select: { id: true, nombre: true } },
  },
  etiqueta: 'componente',
})
