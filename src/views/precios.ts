import { state, currentUser, money } from '../state';
import type { PrecioDraft, Ingrediente } from '../types';
import {
  FAMILY_UNITS, UNIT_FAMILY, UNIT_LABEL, UNIT_TO_BASE, ingredienteCostoBase,
  costoBaseRegistro, mejorRegistro,
} from '../calc';
import { esc, fechaHora } from '../utils';
import { emptyState } from './shared';

export function blankPrecio(ingredienteId: string): PrecioDraft {
  const ing = currentUser()?.ingredientes.find((i) => i.id === ingredienteId);
  return {
    type: 'precio',
    ingredienteId,
    proveedor: '',
    cantidad: ing ? ing.cantidadCompra : 1,
    unidad: ing ? ing.unidadCompra : 'kg',
    precio: 0,
    tipoReg: 'cotizacion',
    usar: true,
  };
}

/** Precio por unidad de compra del insumo (ej. "$ 1.200,00 / kg"). */
function porUnidadCompra(ing: Ingrediente, costoBase: number): string {
  return `${money(costoBase * UNIT_TO_BASE[ing.unidadCompra])} / ${UNIT_LABEL[ing.unidadCompra]}`;
}

export function renderPrecios(): string {
  const u = currentUser();
  if (!u) return '';
  const filtro = state.ui.ingFiltro.trim().toLowerCase();
  const list = u.ingredientes.filter((i) => i.nombre.toLowerCase().includes(filtro));
  const sinPrecio = u.ingredientes.filter((i) => !i.precioCompra).length;
  const sel = u.ingredientes.find((i) => i.id === state.ui.precioIns) || null;

  return `
    <p class="text-muted">Los precios de compra de tus materias primas e insumos. Cargá cotizaciones de distintos proveedores, compará y elegí cuál usar: de acá salen los costos de todas tus recetas.</p>
    ${sinPrecio > 0 ? `<div class="alert alert-warning py-2 small"><i class="bi bi-info-circle me-1"></i><strong>${sinPrecio}</strong> de tus ${u.ingredientes.length} insumos todavía no tienen precio. Cargá el de los que uses.</div>` : ''}
    <div data-bind-root="ui" class="mb-3">
      <input type="search" class="form-control" data-bind="ingFiltro" value="${esc(state.ui.ingFiltro)}" placeholder="Buscar insumo...">
    </div>
    ${list.length === 0 ? emptyState('bi-egg', 'No hay insumos que coincidan.') : `
    <div class="table-responsive">
      <table class="table table-hover align-middle bg-white">
        <thead><tr><th>Insumo</th><th>Precio vigente</th><th>Mejor cotización</th><th>Registros</th><th class="text-end">Acciones</th></tr></thead>
        <tbody>
          ${list.map((ing) => {
            const mejor = mejorRegistro(u.precios, ing.id);
            const n = u.precios.filter((p) => p.ingredienteId === ing.id).length;
            const vigente = ing.precioCompra
              ? `<strong>${porUnidadCompra(ing, ingredienteCostoBase(ing))}</strong>`
              : '<span class="badge text-bg-warning">Sin precio</span>';
            const mejorTxt = mejor
              ? `${porUnidadCompra(ing, costoBaseRegistro(mejor))} <span class="text-muted small">${esc(mejor.proveedor || 'sin proveedor')}</span>${costoBaseRegistro(mejor) < ingredienteCostoBase(ing) - 1e-12 && ing.precioCompra ? ' <span class="badge text-bg-success">más barato</span>' : ''}`
              : '<span class="text-muted">—</span>';
            return `<tr class="${state.ui.precioIns === ing.id ? 'table-active' : ''}">
              <td>${esc(ing.nombre)}</td>
              <td>${vigente}</td>
              <td>${mejorTxt}</td>
              <td>${n}</td>
              <td class="text-end text-nowrap">
                <button type="button" class="btn btn-sm btn-outline-success" data-action="precio-new" data-id="${ing.id}"><i class="bi bi-plus-lg"></i> Precio</button>
                <button type="button" class="btn btn-sm btn-outline-secondary" data-action="precio-hist" data-id="${ing.id}" ${n ? '' : 'disabled'}><i class="bi bi-clock-history"></i> Historial</button>
              </td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>`}
    ${sel ? renderHistorial(sel) : ''}
  `;
}

function renderHistorial(ing: Ingrediente): string {
  const u = currentUser()!;
  const regs = u.precios.filter((p) => p.ingredienteId === ing.id).sort((a, b) => b.fecha - a.fecha);
  const mejor = mejorRegistro(u.precios, ing.id);
  return `
    <div class="card shadow-sm mt-3">
      <div class="card-header bg-white fw-semibold d-flex justify-content-between align-items-center">
        Historial de precios — ${esc(ing.nombre)}
        <button type="button" class="btn-close" data-action="precio-hist" data-id="${ing.id}" aria-label="Cerrar"></button>
      </div>
      <div class="table-responsive">
        <table class="table table-sm align-middle mb-0">
          <thead><tr><th>Fecha</th><th>Proveedor</th><th>Tipo</th><th>Presentación</th><th>Precio</th><th>Por ${UNIT_LABEL[ing.unidadCompra]}</th><th></th></tr></thead>
          <tbody>
            ${regs.map((r) => `<tr class="${mejor && mejor.id === r.id ? 'table-success' : ''}">
              <td class="text-nowrap">${fechaHora(r.fecha)}</td>
              <td>${esc(r.proveedor || '—')}</td>
              <td><span class="badge ${r.tipo === 'compra' ? 'text-bg-success' : 'text-bg-secondary'}">${r.tipo === 'compra' ? 'compra' : 'cotización'}</span></td>
              <td>${r.cantidad} ${UNIT_LABEL[r.unidad]}</td>
              <td>${money(r.precio)}</td>
              <td>${porUnidadCompra(ing, costoBaseRegistro(r))}</td>
              <td class="text-end text-nowrap">
                <button type="button" class="btn btn-sm btn-outline-success" data-action="precio-use" data-id="${r.id}">Usar este precio</button>
                <button type="button" class="btn btn-sm btn-outline-danger" data-action="precio-delete" data-id="${r.id}" aria-label="Eliminar"><i class="bi bi-trash"></i></button>
              </td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
}

export function renderPrecioForm(d: PrecioDraft): string {
  const u = currentUser()!;
  const ing = u.ingredientes.find((i) => i.id === d.ingredienteId);
  if (!ing) return '';
  const fam = UNIT_FAMILY[ing.unidadCompra];
  const costo = d.cantidad * UNIT_TO_BASE[d.unidad] ? d.precio / (d.cantidad * UNIT_TO_BASE[d.unidad]) : 0;
  return `
    <h1 class="h4 mb-1">Agregar precio</h1>
    <p class="text-muted">${esc(ing.nombre)}</p>
    <div class="card shadow-sm" data-bind-root="draft">
      <div class="card-body">
        <div class="row g-3">
          <div class="col-md-6">
            <label class="form-label">Proveedor</label>
            <input type="text" class="form-control" data-bind="proveedor" value="${esc(d.proveedor)}" placeholder="Ej: Mayorista Sur">
          </div>
          <div class="col-md-6">
            <label class="form-label d-block">Tipo de registro</label>
            <div class="form-check form-check-inline">
              <input class="form-check-input" type="radio" name="tipoReg" id="tr-cot" data-bind="tipoReg" value="cotizacion" ${d.tipoReg === 'cotizacion' ? 'checked' : ''}>
              <label class="form-check-label" for="tr-cot">Cotización (presupuesto)</label>
            </div>
            <div class="form-check form-check-inline">
              <input class="form-check-input" type="radio" name="tipoReg" id="tr-comp" data-bind="tipoReg" value="compra" ${d.tipoReg === 'compra' ? 'checked' : ''}>
              <label class="form-check-label" for="tr-comp">Compra realizada</label>
            </div>
          </div>
          <div class="col-6 col-md-3">
            <label class="form-label">Cantidad</label>
            <input type="number" min="0" step="any" class="form-control" data-bind="cantidad" data-bind-type="number" value="${d.cantidad}">
          </div>
          <div class="col-6 col-md-3">
            <label class="form-label">Unidad</label>
            <select class="form-select" data-bind="unidad">
              ${FAMILY_UNITS[fam].map((o) => `<option value="${o}" ${o === d.unidad ? 'selected' : ''}>${UNIT_LABEL[o]}</option>`).join('')}
            </select>
          </div>
          <div class="col-md-6">
            <label class="form-label">Precio por esa cantidad</label>
            <input type="number" min="0" step="any" class="form-control" data-bind="precio" data-bind-type="number" value="${d.precio}">
          </div>
          <div class="col-md-6">
            <div class="alert alert-light border mb-0 py-2">Equivale a <strong>${porUnidadCompra(ing, costo)}</strong></div>
          </div>
          <div class="col-md-6 d-flex align-items-center">
            <div class="form-check">
              <input class="form-check-input" type="checkbox" id="usar-precio" data-bind="usar" ${d.usar ? 'checked' : ''}>
              <label class="form-check-label" for="usar-precio">Usar como precio vigente del insumo</label>
            </div>
          </div>
        </div>
      </div>
      <div class="card-footer bg-white d-flex gap-2 justify-content-end">
        <button type="button" class="btn btn-outline-secondary" data-action="precio-cancel">Cancelar</button>
        <button type="button" class="btn btn-success" data-action="precio-save">Guardar precio</button>
      </div>
    </div>
  `;
}
