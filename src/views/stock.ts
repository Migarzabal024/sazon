import { state, currentUser, money } from '../state';
import type { MovimientoDraft, MovTipo, Ingrediente } from '../types';
import {
  stockMap, formatCantidad, estadoStock, stockMinimoBase, UNIT_FAMILY, UNIT_TO_BASE,
  FAMILY_UNITS, UNIT_LABEL, ingredienteCostoBase,
} from '../calc';
import { esc, fechaHora } from '../utils';
import { emptyState, tabsHtml } from './shared';
import { renderIngredienteForm } from './ingredientes';

export const MOTIVOS: Record<MovTipo, string[]> = {
  entrada: ['Compra', 'Devolución', 'Otro'],
  salida: ['Uso en producción', 'Merma o desperdicio', 'Venta directa', 'Otro'],
  ajuste: ['Conteo de inventario'],
};

export function blankMovimiento(ingredienteId: string, tipo: MovTipo): MovimientoDraft {
  const ing = currentUser()?.ingredientes.find((i) => i.id === ingredienteId);
  const fam = ing ? UNIT_FAMILY[ing.unidadCompra] : 'peso';
  const opts = FAMILY_UNITS[fam];
  return {
    type: 'movimiento',
    ingredienteId,
    tipo,
    cantidad: 0,
    unidad: ing ? ing.unidadCompra : opts[0],
    motivo: MOTIVOS[tipo][0],
    nota: '',
    precioTotal: 0,
    proveedor: '',
  };
}

const TABS = [
  { key: 'existencias', label: 'Existencias', icon: 'bi-box-seam' },
  { key: 'movimientos', label: 'Movimientos', icon: 'bi-arrow-left-right' },
  { key: 'reabastecer', label: 'Reabastecer', icon: 'bi-cart-plus' },
];

function estadoBadge(ing: Ingrediente, stockBase: number): string {
  switch (estadoStock(ing, stockBase)) {
    case 'negativo': return '<span class="badge text-bg-danger">Revisar (negativo)</span>';
    case 'sin': return '<span class="badge text-bg-danger">Sin stock</span>';
    case 'bajo': return '<span class="badge text-bg-warning">Bajo mínimo</span>';
    case 'ok': return '<span class="badge text-bg-success">OK</span>';
    default: return '<span class="text-muted">—</span>';
  }
}

export function renderStock(): string {
  const u = currentUser();
  if (!u) return '';
  if (state.draft?.type === 'ingrediente') return renderIngredienteForm(state.draft);
  if (state.draft?.type === 'movimiento') return renderMovimientoForm(state.draft);

  let body = '';
  if (state.ui.tabStock === 'movimientos') body = renderMovimientos();
  else if (state.ui.tabStock === 'reabastecer') body = renderReabastecer();
  else body = renderExistencias();

  return `
    <div class="d-flex align-items-center justify-content-between mb-2">
      <h1 class="h3 mb-0">Control de stock</h1>
      <button type="button" class="btn btn-success" data-action="ingrediente-new"><i class="bi bi-plus-lg me-1"></i>Nuevo insumo</button>
    </div>
    <p class="text-muted">Registrá las entradas y salidas de tus insumos para tener siempre un registro real de lo que tenés.</p>
    ${tabsHtml(TABS, state.ui.tabStock, 'tab-stock')}
    ${body}
  `;
}

function renderExistencias(): string {
  const u = currentUser()!;
  const stock = stockMap(u.movimientos);
  const filtro = state.ui.ingFiltro.trim().toLowerCase();
  const list = u.ingredientes.filter((i) => i.nombre.toLowerCase().includes(filtro));
  const alertas = u.ingredientes.filter((i) => ['sin', 'bajo', 'negativo'].includes(estadoStock(i, stock[i.id] || 0))).length;
  const conStock = u.ingredientes.filter((i) => (stock[i.id] || 0) !== 0).length;

  return `
    ${alertas > 0 ? `<div class="alert alert-warning py-2 small"><i class="bi bi-exclamation-triangle me-1"></i><strong>${alertas}</strong> insumo${alertas === 1 ? '' : 's'} para revisar o reabastecer. <button type="button" class="btn btn-link btn-sm p-0 align-baseline" data-action="tab-stock" data-tab="reabastecer">Ver lista de reabastecimiento</button></div>` : ''}
    ${conStock === 0 ? `<div class="alert alert-info py-2 small"><i class="bi bi-info-circle me-1"></i>Tenés ${u.ingredientes.length} insumos básicos precargados, todos con stock en cero. Usá <strong>Entrada</strong> para cargar lo que tenés hoy y <strong>Editar</strong> para definir su stock mínimo.</div>` : ''}
    <div data-bind-root="ui" class="mb-3">
      <input type="search" class="form-control" data-bind="ingFiltro" value="${esc(state.ui.ingFiltro)}" placeholder="Buscar insumo...">
    </div>
    ${list.length === 0 ? emptyState('bi-box', 'No hay insumos que coincidan.') : `
    <div class="table-responsive">
      <table class="table table-hover align-middle bg-white">
        <thead><tr><th>Insumo</th><th>Stock actual</th><th class="d-none d-md-table-cell">Mínimo</th><th class="d-none d-md-table-cell">Estado</th><th class="text-end">Registrar</th></tr></thead>
        <tbody>
          ${list.map((ing) => {
            const fam = UNIT_FAMILY[ing.unidadCompra];
            const st = stock[ing.id] || 0;
            return `<tr>
              <td>${esc(ing.nombre)}<div class="d-md-none mt-1">${estadoBadge(ing, st)}</div></td>
              <td><strong>${formatCantidad(st, fam)}</strong></td>
              <td class="text-muted d-none d-md-table-cell">${ing.stockMinimo ? formatCantidad(stockMinimoBase(ing), fam) : '—'}</td>
              <td class="d-none d-md-table-cell">${estadoBadge(ing, st)}</td>
              <td class="text-end text-nowrap">
                <button type="button" class="btn btn-sm btn-outline-success" data-action="mov-new" data-id="${ing.id}" data-tipo="entrada" title="Entrada" aria-label="Entrada"><i class="bi bi-box-arrow-in-down"></i><span class="d-none d-md-inline"> Entrada</span></button>
                <button type="button" class="btn btn-sm btn-outline-danger" data-action="mov-new" data-id="${ing.id}" data-tipo="salida" title="Salida" aria-label="Salida"><i class="bi bi-box-arrow-up"></i><span class="d-none d-md-inline"> Salida</span></button>
                <button type="button" class="btn btn-sm btn-outline-secondary" data-action="mov-new" data-id="${ing.id}" data-tipo="ajuste" title="Ajustar al conteo real"><i class="bi bi-sliders"></i></button>
                <button type="button" class="btn btn-sm btn-outline-secondary" data-action="ingrediente-edit" data-id="${ing.id}" title="Editar insumo"><i class="bi bi-pencil"></i></button>
                <button type="button" class="btn btn-sm btn-outline-secondary" data-action="ingrediente-delete" data-id="${ing.id}" title="Eliminar insumo"><i class="bi bi-trash"></i></button>
              </td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>`}
  `;
}

function renderMovimientos(): string {
  const u = currentUser()!;
  const filtro = state.ui.movFiltro.trim().toLowerCase();
  const nombre = (id: string) => u.ingredientes.find((i) => i.id === id);
  const movs = [...u.movimientos]
    .reverse()
    .filter((m) => (nombre(m.ingredienteId)?.nombre || '').toLowerCase().includes(filtro))
    .slice(0, 200);

  return `
    <div data-bind-root="ui" class="mb-3">
      <input type="search" class="form-control" data-bind="movFiltro" value="${esc(state.ui.movFiltro)}" placeholder="Filtrar por insumo...">
    </div>
    ${movs.length === 0 ? emptyState('bi-arrow-left-right', 'Todavía no hay movimientos registrados.') : `
    <div class="table-responsive">
      <table class="table table-sm align-middle bg-white">
        <thead><tr><th>Fecha</th><th>Insumo</th><th>Tipo</th><th class="text-end">Cantidad</th><th>Motivo</th></tr></thead>
        <tbody>
          ${movs.map((m) => {
            const ing = nombre(m.ingredienteId);
            const fam = ing ? UNIT_FAMILY[ing.unidadCompra] : 'peso';
            const badge = m.tipo === 'entrada' ? 'text-bg-success' : m.tipo === 'salida' ? 'text-bg-danger' : 'text-bg-secondary';
            return `<tr>
              <td class="text-nowrap">${fechaHora(m.fecha)}</td>
              <td>${esc(ing?.nombre || '(insumo eliminado)')}</td>
              <td><span class="badge ${badge}">${m.tipo}</span></td>
              <td class="text-end ${m.cantidad < 0 ? 'text-danger' : 'text-success'}">${m.cantidad > 0 ? '+' : '−'}${formatCantidad(Math.abs(m.cantidad), fam)}</td>
              <td>${esc(m.motivo)}${m.nota ? ` <span class="text-muted">· ${esc(m.nota)}</span>` : ''}</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>`}
  `;
}

function renderReabastecer(): string {
  const u = currentUser()!;
  const stock = stockMap(u.movimientos);
  const items = u.ingredientes
    .map((ing) => ({ ing, st: stock[ing.id] || 0, min: stockMinimoBase(ing) }))
    .filter(({ min, st }) => min > 0 && st < min);

  if (items.length === 0) {
    const conMin = u.ingredientes.filter((i) => i.stockMinimo > 0).length;
    return emptyState('bi-check-circle', conMin === 0
      ? 'Todavía no definiste stock mínimo en ningún insumo. Editá un insumo para que te avise cuándo reabastecer.'
      : 'Todo en orden: ningún insumo está por debajo de su mínimo.');
  }

  let total = 0;
  const rows = items.map(({ ing, st, min }) => {
    const fam = UNIT_FAMILY[ing.unidadCompra];
    const faltante = Math.max(0, min - st);
    const costo = faltante * ingredienteCostoBase(ing);
    total += costo;
    return `<tr>
      <td>${esc(ing.nombre)}</td>
      <td>${formatCantidad(st, fam)}</td>
      <td>${formatCantidad(min, fam)}</td>
      <td><strong>${formatCantidad(faltante, fam)}</strong></td>
      <td>${ing.precioCompra ? money(costo) : '<span class="badge text-bg-warning">Sin precio</span>'}</td>
      <td class="text-end"><button type="button" class="btn btn-sm btn-outline-success" data-action="mov-new" data-id="${ing.id}" data-tipo="entrada"><i class="bi bi-box-arrow-in-down"></i> Registrar compra</button></td>
    </tr>`;
  }).join('');

  return `
    <p class="text-muted">Insumos por debajo de su mínimo. La cantidad sugerida es lo que falta para volver al mínimo, valorizada al precio vigente de cada insumo.</p>
    <div class="table-responsive">
      <table class="table align-middle bg-white">
        <thead><tr><th>Insumo</th><th>Stock</th><th>Mínimo</th><th>Falta</th><th>Costo estimado</th><th></th></tr></thead>
        <tbody>${rows}</tbody>
        <tfoot><tr><th colspan="4" class="text-end">Total estimado de la compra</th><th colspan="2">${money(total)}</th></tr></tfoot>
      </table>
    </div>
  `;
}

export function renderMovimientoForm(d: MovimientoDraft): string {
  const u = currentUser()!;
  const ing = u.ingredientes.find((i) => i.id === d.ingredienteId);
  if (!ing) return '';
  const fam = UNIT_FAMILY[ing.unidadCompra];
  const stock = (stockMap(u.movimientos)[ing.id] || 0);
  const cantBase = (d.cantidad || 0) * UNIT_TO_BASE[d.unidad];
  let nuevo = stock;
  if (d.tipo === 'entrada') nuevo = stock + cantBase;
  if (d.tipo === 'salida') nuevo = stock - cantBase;
  if (d.tipo === 'ajuste') nuevo = cantBase;
  const titulo = d.tipo === 'entrada' ? 'Registrar entrada' : d.tipo === 'salida' ? 'Registrar salida' : 'Ajustar al conteo real';

  return `
    <h1 class="h4 mb-1">${titulo}</h1>
    <p class="text-muted">${esc(ing.nombre)} · stock actual <strong>${formatCantidad(stock, fam)}</strong></p>
    <div class="card shadow-sm" data-bind-root="draft">
      <div class="card-body">
        <div class="row g-3">
          <div class="col-7 col-md-4">
            <label class="form-label">${d.tipo === 'ajuste' ? 'Cantidad real contada' : 'Cantidad'}</label>
            <input type="number" min="0" step="any" class="form-control" data-bind="cantidad" data-bind-type="number" value="${d.cantidad}">
          </div>
          <div class="col-5 col-md-2">
            <label class="form-label">Unidad</label>
            <select class="form-select" data-bind="unidad">
              ${FAMILY_UNITS[fam].map((o) => `<option value="${o}" ${o === d.unidad ? 'selected' : ''}>${UNIT_LABEL[o]}</option>`).join('')}
            </select>
          </div>
          ${d.tipo !== 'ajuste' ? `
          <div class="col-md-6">
            <label class="form-label">Motivo</label>
            <select class="form-select" data-bind="motivo">
              ${MOTIVOS[d.tipo].map((m) => `<option ${m === d.motivo ? 'selected' : ''}>${m}</option>`).join('')}
            </select>
          </div>` : ''}
          ${d.tipo === 'entrada' ? `
          <div class="col-md-6">
            <label class="form-label">Proveedor (opcional)</label>
            <input type="text" class="form-control" data-bind="proveedor" value="${esc(d.proveedor)}" placeholder="Ej: Mayorista Sur">
          </div>
          <div class="col-md-6">
            <label class="form-label">Precio total pagado (opcional)</label>
            <input type="number" min="0" step="any" class="form-control" data-bind="precioTotal" data-bind-type="number" value="${d.precioTotal}">
            <div class="form-text">Si lo cargás, se guarda en el historial de precios y pasa a ser el precio vigente del insumo.</div>
          </div>` : ''}
          <div class="col-12">
            <label class="form-label">Nota (opcional)</label>
            <input type="text" class="form-control" data-bind="nota" value="${esc(d.nota)}">
          </div>
          <div class="col-12">
            <div class="alert ${nuevo < 0 ? 'alert-danger' : 'alert-light border'} mb-0 py-2">
              Stock después del movimiento: <strong>${formatCantidad(nuevo, fam)}</strong>
              ${nuevo < 0 ? ' — quedaría en negativo, revisá la cantidad.' : ''}
            </div>
          </div>
        </div>
      </div>
      <div class="card-footer bg-white d-flex gap-2 justify-content-end">
        <button type="button" class="btn btn-outline-secondary" data-action="mov-cancel">Cancelar</button>
        <button type="button" class="btn btn-success" data-action="mov-save">Guardar movimiento</button>
      </div>
    </div>
  `;
}
