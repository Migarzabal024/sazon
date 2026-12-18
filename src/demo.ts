// Datos de ejemplo para probar la app sin cargar nada a mano.
// Todo lo que se crea acá lleva el prefijo "demo-" para poder borrarlo sin tocar tus datos reales.

import type { Movimiento, PrecioRegistro, Receta, User } from './types';

const DIA = 86400000;
const B = (id: string) => `base-${id}`;

// [id del catálogo, precio del paquete, stock mínimo (en unidad de compra)]
const PRECIOS: [string, number, number][] = [
  ['harina-0000', 1200, 2], ['azucar', 1100, 1], ['manteca', 2600, 400], ['huevos', 3000, 12],
  ['dulce-de-leche', 5200, 0], ['almidon-maiz', 1800, 0], ['levadura-seca', 5000, 100],
  ['leche', 1300, 1], ['esencia-vainilla', 3200, 0],
];

// [id, cantidad en unidad base (g / ml / unidad), proveedor, precio pagado]
const COMPRAS: [string, number, string, number][] = [
  ['harina-0000', 5000, 'Mayorista Sur', 6000], ['azucar', 3000, 'Mayorista Sur', 3300],
  ['manteca', 1200, 'Lácteos del Valle', 15600], ['huevos', 30, 'Granja Sol', 7500],
  ['dulce-de-leche', 2000, 'Lácteos del Valle', 10400], ['almidon-maiz', 1500, 'Mayorista Sur', 5400],
  ['levadura-seca', 80, 'Mayorista Sur', 800], ['leche', 4000, 'Almacén Central', 5200],
  ['esencia-vainilla', 100, 'Almacén Central', 3200],
];

function recetas(now: number): Receta[] {
  const l = (id: string, cantidad: number, unidad: 'g' | 'ml' | 'unidad') => ({ ingredienteId: B(id), cantidad, unidad });
  const base = { fotoDataUrl: '', indirectos: [], notas: '', anotaciones: [] };
  return [
    { ...base, id: 'demo-medialunas', nombre: 'Medialunas de manteca', categoria: 'Panadería', tiempoPrep: '3 h (con reposo)',
      rendimientoCantidad: 12, rendimientoUnidad: 'unidades', manoObraMin: 90,
      ingredientes: [l('harina-0000', 500, 'g'), l('manteca', 250, 'g'), l('huevos', 2, 'unidad'), l('azucar', 60, 'g'), l('leche', 150, 'ml'), l('levadura-seca', 10, 'g')],
      pasos: ['Mezclar los secos y armar la masa con huevos y leche.', 'Laminar con la manteca y dar tres vueltas.', 'Cortar, armar y dejar levar 1 h.', 'Hornear a 180 °C por 18 minutos.'],
      anotaciones: [{ id: 'demo-n1', fecha: now - 2 * DIA, texto: 'Bajé la manteca de 280 a 250 g: queda menos grasosa.' }] },
    { ...base, id: 'demo-alfajores', nombre: 'Alfajores de maicena', categoria: 'Repostería', tiempoPrep: '1 h 30',
      rendimientoCantidad: 24, rendimientoUnidad: 'alfajores', manoObraMin: 75,
      ingredientes: [l('almidon-maiz', 300, 'g'), l('harina-0000', 200, 'g'), l('manteca', 200, 'g'), l('azucar', 100, 'g'), l('huevos', 3, 'unidad'), l('esencia-vainilla', 5, 'ml'), l('dulce-de-leche', 500, 'g')],
      pasos: ['Cremar manteca y azúcar; sumar yemas y vainilla.', 'Incorporar harina y maicena; descansar 30 min.', 'Estirar, cortar y hornear 10 min a 170 °C.', 'Rellenar con dulce de leche.'] },
    { ...base, id: 'demo-pan', nombre: 'Pan casero', categoria: 'Panadería', tiempoPrep: '2 h 30',
      rendimientoCantidad: 2, rendimientoUnidad: 'panes', manoObraMin: 45,
      ingredientes: [l('harina-0000', 1000, 'g'), l('levadura-seca', 15, 'g'), l('leche', 600, 'ml')],
      pasos: ['Mezclar y amasar 10 minutos.', 'Leudar 1 h 30.', 'Formar y hornear 35 minutos.'] },
  ];
}

export function cargarDemo(u: User): void {
  const now = Date.now();
  // Precios y mínimos solo donde todavía no cargaste nada
  for (const [id, precio, minimo] of PRECIOS) {
    const ing = u.ingredientes.find((i) => i.id === B(id));
    if (ing && !ing.precioCompra) { ing.precioCompra = precio; ing.stockMinimo = minimo; }
  }
  if (!u.config.costoHoraManoObra) u.config.costoHoraManoObra = 2500;

  u.recetas.push(...recetas(now).filter((r) => !u.recetas.some((x) => x.id === r.id)));

  const movs: Movimiento[] = COMPRAS.map(([id, cantidad, proveedor], i) => ({
    id: `demo-m${i}`, ingredienteId: B(id), fecha: now - (5 - (i % 4)) * DIA, tipo: 'entrada', cantidad,
    motivo: 'Compra', nota: proveedor,
  }));
  movs.push(
    { id: 'demo-m20', ingredienteId: B('huevos'), fecha: now - 3 * DIA, tipo: 'salida', cantidad: -2, motivo: 'Merma o desperdicio', nota: 'Se rompieron dos' },
    { id: 'demo-m21', ingredienteId: B('harina-0000'), fecha: now - 2 * DIA, tipo: 'salida', cantidad: -1500, motivo: 'Uso en producción', nota: 'Lote de pan' },
  );
  u.movimientos.push(...movs);

  const precios: PrecioRegistro[] = COMPRAS.map(([id, , proveedor, precio], i) => {
    const ing = u.ingredientes.find((x) => x.id === B(id));
    return { id: `demo-p${i}`, ingredienteId: B(id), proveedor, fecha: now - 5 * DIA, cantidad: ing ? ing.cantidadCompra : 1,
      unidad: ing ? ing.unidadCompra : 'kg', precio: ing ? ing.precioCompra || precio : precio, tipo: 'compra' as const };
  });
  precios.push({ id: 'demo-p20', ingredienteId: B('harina-0000'), proveedor: 'Distribuidora Norte', fecha: now - 1 * DIA, cantidad: 1, unidad: 'kg', precio: 1000, tipo: 'cotizacion' });
  u.precios.push(...precios);

  u.presupuestos.push({ id: 'demo-pres1', fecha: now - DIA, cliente: 'Cafetería Luna', recetaId: 'demo-medialunas', recetaNombre: 'Medialunas de manteca',
    cantidad: 60, precioUnitario: 650, total: 39000, costoTotal: 28000, ganancia: 11000, canal: 'Venta directa' });
}

export function borrarDemo(u: User): void {
  const es = (x: { id: string }) => x.id.startsWith('demo-');
  u.recetas = u.recetas.filter((x) => !es(x));
  u.movimientos = u.movimientos.filter((x) => !es(x));
  u.precios = u.precios.filter((x) => !es(x));
  u.presupuestos = u.presupuestos.filter((x) => !es(x));
  for (const [id, precio] of PRECIOS) {
    const ing = u.ingredientes.find((i) => i.id === B(id));
    if (ing && ing.precioCompra === precio) { ing.precioCompra = 0; ing.stockMinimo = 0; }
  }
}

export function hayDemo(u: User): boolean {
  return u.recetas.some((r) => r.id.startsWith('demo-'));
}
