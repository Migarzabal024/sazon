// Tipos de dominio de Sazón.
// Todo el estado de un usuario vive en un único objeto `User` (ver storage.ts).

export type UnidadMedida = 'kg' | 'g' | 'l' | 'ml' | 'unidad';
export type FamiliaUnidad = 'peso' | 'volumen' | 'unidad';
export type ModoMargen = 'costo' | 'venta';
export type ModoAsignacionCosto = 'porLote' | 'porUnidad';

export interface Ingrediente {
  id: string;
  nombre: string;
  unidadCompra: UnidadMedida;
  cantidadCompra: number;
  precioCompra: number;
  stockMinimo: number; // en unidades de compra (ej. kg)
}

export interface RecetaIngredienteLinea {
  ingredienteId: string;
  cantidad: number;
  unidad: UnidadMedida;
}

export interface Receta {
  id: string;
  nombre: string;
  categoria: string;
  fotoDataUrl: string;
  tiempoPrep: string;
  rendimientoCantidad: number;
  rendimientoUnidad: string;
  ingredientes: RecetaIngredienteLinea[];
  indirectos: string[]; // ids de CostoIndirecto asignados
  pasos: string[];
  notas: string;
  manoObraMin: number; // minutos de trabajo por lote
  anotaciones: Anotacion[];
}

export interface Anotacion {
  id: string;
  fecha: number;
  texto: string;
}

export type MovTipo = 'entrada' | 'salida' | 'ajuste';

/** Movimiento de stock. `cantidad` va en unidades base (g/ml/unidad) y con signo. */
export interface Movimiento {
  id: string;
  ingredienteId: string;
  fecha: number;
  tipo: MovTipo;
  cantidad: number;
  motivo: string;
  nota: string;
}

export interface PrecioRegistro {
  id: string;
  ingredienteId: string;
  proveedor: string;
  fecha: number;
  cantidad: number;
  unidad: UnidadMedida;
  precio: number;
  tipo: 'cotizacion' | 'compra';
}

export interface Presupuesto {
  id: string;
  fecha: number;
  cliente: string;
  recetaId: string;
  recetaNombre: string;
  cantidad: number;
  precioUnitario: number;
  total: number;
  costoTotal: number;
  ganancia: number;
  canal: string;
}

export interface CostoIndirecto {
  id: string;
  nombre: string;
  monto: number;
  modo: ModoAsignacionCosto;
}

export interface CanalVenta {
  id: string;
  nombre: string;
  comision: number; // %
}

export interface UserConfig {
  monedaCode: string;
  monedaSimboloCustom: string;
  impuestoDefault: number;
  margenDefault: number;
  modoMargenDefault: ModoMargen;
  margenMinimo: number;
  costoHoraManoObra: number;
  canales: CanalVenta[];
}

export interface UserMeta {
  lastSavedAt?: number;
  baseSeeded?: boolean;
}

export interface User {
  password: string;
  config: UserConfig;
  ingredientes: Ingrediente[];
  recetas: Receta[];
  costosIndirectos: CostoIndirecto[];
  movimientos: Movimiento[];
  precios: PrecioRegistro[];
  presupuestos: Presupuesto[];
  meta?: UserMeta;
}

export interface Database {
  users: Record<string, User>;
}

export interface CostosReceta {
  directoTotal: number;
  directoPorUnidad: number;
  indirectoPorUnidad: number;
  manoObraPorUnidad: number;
  costoPorUnidad: number;
}

export interface ResultadoCotizacion {
  precioFinal: number;
  netoRecibido: number;
  gananciaNeta: number;
  margenSobreCosto: number;
  margenSobreVenta: number;
}

/** Borrador en edición (formulario abierto). */
export interface RecetaDraft extends Receta { type: 'receta'; }
export interface IngredienteDraft extends Ingrediente { type: 'ingrediente'; }
export interface CostoDraft extends CostoIndirecto { type: 'costo'; }
export interface MovimientoDraft {
  type: 'movimiento';
  ingredienteId: string;
  tipo: MovTipo;
  cantidad: number;
  unidad: UnidadMedida;
  motivo: string;
  nota: string;
  precioTotal: number;
  proveedor: string;
}
export interface PrecioDraft {
  type: 'precio';
  ingredienteId: string;
  proveedor: string;
  cantidad: number;
  unidad: UnidadMedida;
  precio: number;
  tipoReg: 'cotizacion' | 'compra';
  usar: boolean;
}

export type Draft = RecetaDraft | IngredienteDraft | CostoDraft | MovimientoDraft | PrecioDraft | null;

export type ConfirmKind = 'receta' | 'ingrediente' | 'costo' | 'precio' | 'presupuesto';

export interface ConfirmDeleteInfo {
  kind: ConfirmKind;
  id: string;
  title: string;
  body: string;
}

export type ViewName = 'inicio' | 'recetario' | 'cotizador' | 'stock' | 'config';
export type TabCot = 'cotizar' | 'precios' | 'manoobra' | 'rentabilidad';
export type TabStock = 'existencias' | 'movimientos' | 'reabastecer';

export interface ViewState {
  name: ViewName;
}
