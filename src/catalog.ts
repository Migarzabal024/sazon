// Catálogo de ingredientes básicos que se precargan en cada cuenta.
// Los precios arrancan en 0 a propósito: cada emprendedor completa el
// precio real que paga. Los ids son estables para no duplicar nada al migrar.

import type { Ingrediente, UnidadMedida, User } from './types';

type Item = [id: string, nombre: string, unidad: UnidadMedida, cantidad: number];

export const CATALOGO_BASE: { grupo: string; items: Item[] }[] = [
  { grupo: 'Harinas y almidones', items: [
    ['harina-0000', 'Harina 0000', 'kg', 1],
    ['harina-000', 'Harina 000', 'kg', 1],
    ['harina-integral', 'Harina integral', 'kg', 1],
    ['harina-leudante', 'Harina leudante', 'kg', 1],
    ['almidon-maiz', 'Almidón de maíz (maicena)', 'g', 500],
    ['avena', 'Avena arrollada', 'kg', 1],
    ['pan-rallado', 'Pan rallado', 'kg', 1],
  ]},
  { grupo: 'Azúcares y endulzantes', items: [
    ['azucar', 'Azúcar', 'kg', 1],
    ['azucar-impalpable', 'Azúcar impalpable', 'kg', 1],
    ['azucar-mascabo', 'Azúcar mascabo', 'kg', 1],
    ['miel', 'Miel', 'kg', 1],
    ['dulce-de-leche', 'Dulce de leche', 'kg', 1],
  ]},
  { grupo: 'Líquidos', items: [
    ['agua', 'Agua', 'l', 1],
    ['leche', 'Leche', 'l', 1],
    ['crema-de-leche', 'Crema de leche', 'ml', 500],
    ['aceite-girasol', 'Aceite de girasol', 'l', 1],
    ['aceite-oliva', 'Aceite de oliva', 'l', 1],
    ['vinagre', 'Vinagre', 'l', 1],
  ]},
  { grupo: 'Lácteos y huevos', items: [
    ['huevos', 'Huevos', 'unidad', 12],
    ['manteca', 'Manteca', 'g', 200],
    ['margarina', 'Margarina', 'g', 200],
    ['queso-cremoso', 'Queso cremoso', 'kg', 1],
    ['queso-rallado', 'Queso rallado', 'g', 200],
    ['queso-crema', 'Queso crema', 'g', 300],
  ]},
  { grupo: 'Leudantes y repostería', items: [
    ['levadura-seca', 'Levadura seca', 'g', 500],
    ['levadura-fresca', 'Levadura fresca', 'g', 500],
    ['polvo-hornear', 'Polvo de hornear', 'g', 100],
    ['bicarbonato', 'Bicarbonato de sodio', 'g', 100],
    ['cacao-amargo', 'Cacao amargo', 'g', 500],
    ['chocolate-semiamargo', 'Chocolate semiamargo', 'kg', 1],
    ['esencia-vainilla', 'Esencia de vainilla', 'ml', 100],
    ['gelatina-sin-sabor', 'Gelatina sin sabor', 'g', 100],
    ['nueces', 'Nueces', 'kg', 1],
  ]},
  { grupo: 'Sal y condimentos', items: [
    ['sal-fina', 'Sal fina', 'kg', 1],
    ['sal-gruesa', 'Sal gruesa', 'kg', 1],
    ['pimienta-negra', 'Pimienta negra molida', 'g', 100],
    ['pimenton', 'Pimentón', 'g', 100],
    ['oregano', 'Orégano', 'g', 100],
    ['comino', 'Comino', 'g', 100],
    ['aji-molido', 'Ají molido', 'g', 100],
    ['ajo-polvo', 'Ajo en polvo', 'g', 100],
    ['canela', 'Canela molida', 'g', 100],
    ['nuez-moscada', 'Nuez moscada', 'g', 50],
    ['caldo-cubos', 'Caldo en cubos', 'unidad', 12],
  ]},
  { grupo: 'Verduras y frescos', items: [
    ['cebolla', 'Cebolla', 'kg', 1],
    ['ajo', 'Ajo', 'kg', 1],
    ['papa', 'Papa', 'kg', 1],
    ['tomate', 'Tomate', 'kg', 1],
    ['zanahoria', 'Zanahoria', 'kg', 1],
    ['morron', 'Morrón', 'kg', 1],
    ['limon', 'Limón', 'kg', 1],
  ]},
  { grupo: 'Carnes y almacén', items: [
    ['carne-picada', 'Carne picada', 'kg', 1],
    ['pollo', 'Pollo', 'kg', 1],
    ['jamon-cocido', 'Jamón cocido', 'kg', 1],
    ['arroz', 'Arroz', 'kg', 1],
    ['fideos', 'Fideos secos', 'kg', 1],
    ['tomate-triturado', 'Tomate triturado', 'g', 500],
  ]},
];

const PREFIX = 'base-';

export function ingredientesBase(): Ingrediente[] {
  return CATALOGO_BASE.flatMap((g) => g.items.map(([id, nombre, unidad, cantidad]) => ({
    id: PREFIX + id,
    nombre,
    unidadCompra: unidad,
    cantidadCompra: cantidad,
    precioCompra: 0,
    stockMinimo: 0,
  })));
}

/** Agrega el catálogo base a una cuenta una sola vez (no repone lo que el usuario borre). */
export function ensureBaseIngredients(user: User): boolean {
  if (user.meta?.baseSeeded) return false;
  const existentes = new Set(user.ingredientes.map((i) => i.id));
  const nombres = new Set(user.ingredientes.map((i) => i.nombre.trim().toLowerCase()));
  for (const ing of ingredientesBase()) {
    if (existentes.has(ing.id) || nombres.has(ing.nombre.toLowerCase())) continue;
    user.ingredientes.push(ing);
  }
  user.ingredientes.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  user.meta = { ...(user.meta || {}), baseSeeded: true };
  return true;
}
