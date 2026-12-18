import { state, currentUser, money, costosDe } from '../state';
import {
  calcularCotizacion, requerimientos, stockMap, formatCantidad, UNIT_FAMILY, ingredienteCostoBase,
} from '../calc';
import { esc, pct, clampNum, fechaHora } from '../utils';
import { emptyState, tabsHtml } from './shared';
import { renderPrecios, renderPrecioForm } from './precios';
import { renderManoObraYCostos, renderCostoForm } from './costos';
import { renderRentabilidad } from './rentabilidad';

const TABS = [
  { key: 'cotizar', label: 'Cotizar venta', icon: 'bi-calculator' },
  { key: 'precios', label: 'Precios de compra', icon: 'bi-tags' },
  { key: 'manoobra', label: 'Mano de obra y costos', icon: 'bi-person-workspace' },
  { key: 'rentabilidad', label: 'Rentabilidad', icon: 'bi-bar-chart-line' },
];

export function renderCotizador(): string {
  const u = currentUser();
  if (!u) return '';
  if (state.draft?.type === 'precio') return renderPrecioForm(state.draft);
  if (state.draft?.type === 'costo') return renderCostoForm(state.draft);

  const tab = state.ui.tabCot;
  const body = tab === 'precios' ? renderPrecios()
    : tab === 'manoobra' ? renderManoObraYCostos()
    : tab === 'rentabilidad' ? renderRentabilidad()
    : renderCotizar();

  return `
    <h1 class="h3 mb-2">Cotización</h1>
    <p class="text-muted">Del precio de compra de tus insumos al precio de venta: materias primas, mano de obra, costos indirectos, impuestos y comisiones.</p>
    ${tabsHtml(TABS, tab, 'tab-cot')}
    ${body}
  `;
}

function renderCotizar(): string {
  const u = currentUser()!;

  if (u.recetas.length === 0) {
    return emptyState('bi-journal-plus', 'Cargá al menos una receta en Recetarios para poder cotizarla.');
  }

  const c = state.cotizador;
  if (!c.recetaId || !u.recetas.some((r) => r.id === c.recetaId)) c.recetaId = u.recetas[0].id;
  const receta = u.recetas.find((r) => r.id === c.recetaId)!;
  const costos = costosDe(receta);

  const margen = c.margen ?? u.config.margenDefault;
  const modoMargen = c.modoMargen ?? u.config.modoMargenDefault;
  const impuesto = c.impuesto ?? u.config.impuestoDefault;
  const canal = u.config.canales.find((x) => x.id === c.canalId) ?? u.config.canales[0];
  const comision = canal ? canal.comision : 0;
  const precioManual = c.precioManual.trim() === '' ? null : clampNum(c.precioManual, 0);
  const cantidad = Math.max(0, c.cantidad || 0);

  const r = calcularCotizacion({
    costoPorUnidad: costos.costoPorUnidad,
    margenPct: margen,
    modoMargen,
    impuestoPct: impuesto,
    comisionPct: comision,
    precioManual,
  });

  const bajoMinimo = r.margenSobreCosto * 100 < u.config.margenMinimo;
  const total = r.precioFinal * cantidad;
  const costoTotal = costos.costoPorUnidad * cantidad;
  const gananciaTotal = r.gananciaNeta * cantidad;

  // Insumos para el pedido
  const rendimiento = receta.rendimientoCantidad || 1;
  const lotes = cantidad > 0 ? Math.ceil(cantidad / rendimiento - 1e-9) : 0;
  const stock = stockMap(u.movimientos);
  const reqs = requerimientos(receta, lotes);
  let costoFaltante = 0;
  const filas = reqs.map((q) => {
    const ing = u.ingredientes.find((i) => i.id === q.ingredienteId);
    if (!ing) return '';
    const fam = UNIT_FAMILY[ing.unidadCompra];
    const disp = stock[ing.id] || 0;
    const falta = Math.max(0, q.base - disp);
    costoFaltante += falta * ingredienteCostoBase(ing);
    return `<tr class="${falta > 1e-9 ? 'table-warning' : ''}">
      <td>${esc(ing.nombre)}</td><td>${formatCantidad(q.base, fam)}</td><td>${formatCantidad(disp, fam)}</td>
      <td>${falta > 1e-9 ? `<strong>${formatCantidad(falta, fam)}</strong>` : '<span class="badge text-bg-success">OK</span>'}</td>
    </tr>`;
  }).join('');

  return `
    <div class="row g-3" data-bind-root="cotizador">
      <div class="col-lg-6">
        <div class="card shadow-sm mb-3">
          <div class="card-body">
            <div class="row g-3">
              <div class="col-12">
                <label class="form-label">Receta</label>
                <select class="form-select" data-bind="recetaId">
                  ${u.recetas.map((x) => `<option value="${x.id}" ${x.id === receta.id ? 'selected' : ''}>${esc(x.nombre)}</option>`).join('')}
                </select>
              </div>
              <div class="col-6">
                <label class="form-label">Cantidad pedida (${esc(receta.rendimientoUnidad)})</label>
                <input type="number" min="0" step="any" class="form-control" data-bind="cantidad" data-bind-type="number" value="${c.cantidad}">
              </div>
              <div class="col-6">
                <label class="form-label">Cliente (opcional)</label>
                <input type="text" class="form-control" data-bind="cliente" value="${esc(c.cliente)}" placeholder="Nombre o pedido">
              </div>
              <div class="col-6">
                <label class="form-label">Margen deseado (%)</label>
                <input type="number" step="any" class="form-control" data-bind="margen" data-bind-type="number" value="${margen}">
              </div>
              <div class="col-6">
                <label class="form-label">Margen sobre</label>
                <select class="form-select" data-bind="modoMargen">
                  <option value="costo" ${modoMargen === 'costo' ? 'selected' : ''}>el costo</option>
                  <option value="venta" ${modoMargen === 'venta' ? 'selected' : ''}>el precio de venta</option>
                </select>
              </div>
              <div class="col-6">
                <label class="form-label">Canal de venta</label>
                <select class="form-select" data-bind="canalId">
                  ${u.config.canales.map((x) => `<option value="${x.id}" ${canal && x.id === canal.id ? 'selected' : ''}>${esc(x.nombre)} (${x.comision}%)</option>`).join('')}
                </select>
              </div>
              <div class="col-6">
                <label class="form-label">Impuesto (%)</label>
                <input type="number" step="any" class="form-control" data-bind="impuesto" data-bind-type="number" value="${impuesto}">
              </div>
              <div class="col-12">
                <label class="form-label">Precio unitario manual (opcional)</label>
                <input type="number" step="any" class="form-control" data-bind="precioManual" placeholder="Dejalo vacío para que Sazón lo sugiera" value="${esc(c.precioManual)}">
              </div>
            </div>
          </div>
        </div>

        <div class="card shadow-sm">
          <div class="card-header bg-white fw-semibold">Composición del costo por unidad</div>
          <div class="card-body small">
            <div class="d-flex justify-content-between mb-1"><span>Materias primas e insumos</span><strong>${money(costos.directoPorUnidad)}</strong></div>
            <div class="d-flex justify-content-between mb-1"><span>Mano de obra</span><strong>${money(costos.manoObraPorUnidad)}</strong></div>
            <div class="d-flex justify-content-between mb-2"><span>Costos indirectos</span><strong>${money(costos.indirectoPorUnidad)}</strong></div>
            <hr class="my-2">
            <div class="d-flex justify-content-between"><span>Costo por unidad</span><strong>${money(costos.costoPorUnidad)}</strong></div>
          </div>
        </div>
      </div>

      <div class="col-lg-6">
        <div class="card shadow-sm mb-3 ${bajoMinimo ? 'border-danger' : ''}">
          <div class="card-body">
            <div class="text-center mb-3">
              <div class="text-muted small">Precio de venta sugerido por unidad</div>
              <div class="display-6 fw-bold text-success">${money(r.precioFinal)}</div>
            </div>
            <div class="d-flex justify-content-between small mb-1"><span>Neto recibido por unidad (tras impuesto y comisión)</span><strong>${money(r.netoRecibido)}</strong></div>
            <div class="d-flex justify-content-between small mb-2"><span>Ganancia neta por unidad</span><strong class="text-success">${money(r.gananciaNeta)}</strong></div>
            <div class="d-flex justify-content-between small mb-1"><span>Margen sobre costo</span><strong>${pct(r.margenSobreCosto)}</strong></div>
            <div class="d-flex justify-content-between small"><span>Margen sobre precio de venta</span><strong>${pct(r.margenSobreVenta)}</strong></div>
            ${bajoMinimo ? `<div class="alert alert-danger mt-3 mb-0 py-2 small"><i class="bi bi-exclamation-triangle me-1"></i>Este margen quedó por debajo del mínimo que configuraste (${u.config.margenMinimo}%).</div>` : ''}
          </div>
        </div>

        <div class="card shadow-sm mb-3 border-success">
          <div class="card-header bg-success text-white fw-semibold">Presupuesto del pedido: ${cantidad === 1 ? '1 unidad' : cantidad + ' ' + esc(receta.rendimientoUnidad)}</div>
          <div class="card-body">
            <div class="d-flex justify-content-between mb-1"><span>Total a cobrar</span><strong class="fs-5">${money(total)}</strong></div>
            <div class="d-flex justify-content-between small mb-1"><span>Costo total de producción</span><strong>${money(costoTotal)}</strong></div>
            <div class="d-flex justify-content-between small mb-3"><span>Ganancia neta total</span><strong class="text-success">${money(gananciaTotal)}</strong></div>
            <button type="button" class="btn btn-success w-100" data-action="presupuesto-guardar" ${cantidad > 0 && !isNaN(r.precioFinal) ? '' : 'disabled'}>
              <i class="bi bi-save me-1"></i>Guardar presupuesto
            </button>
          </div>
        </div>

        ${lotes > 0 ? `
        <div class="card shadow-sm">
          <div class="card-header bg-white fw-semibold">Insumos para ${lotes} lote${lotes === 1 ? '' : 's'} (${formatCantidadLotes(lotes * rendimiento)} ${esc(receta.rendimientoUnidad)})</div>
          ${reqs.length ? `<div class="table-responsive"><table class="table table-sm align-middle mb-0">
            <thead><tr><th>Insumo</th><th>Necesario</th><th>En stock</th><th>Falta</th></tr></thead><tbody>${filas}</tbody></table></div>
            ${costoFaltante > 0 ? `<div class="card-footer bg-white small">Comprar lo que falta costaría aprox. <strong>${money(costoFaltante)}</strong></div>` : ''}`
            : '<div class="card-body text-muted small">La receta no tiene ingredientes.</div>'}
        </div>` : ''}
      </div>
    </div>

    ${renderPresupuestos()}
  `;
}

function formatCantidadLotes(n: number): string {
  return (Math.round(n * 100) / 100).toLocaleString('es-AR');
}

function renderPresupuestos(): string {
  const u = currentUser()!;
  if (u.presupuestos.length === 0) return '';
  return `
    <h2 class="h5 mt-4">Presupuestos guardados</h2>
    <div class="table-responsive">
      <table class="table table-sm align-middle bg-white">
        <thead><tr><th>Fecha</th><th>Cliente</th><th>Receta</th><th>Cantidad</th><th>Total</th><th>Ganancia</th><th></th></tr></thead>
        <tbody>
          ${[...u.presupuestos].reverse().map((p) => `<tr>
            <td class="text-nowrap">${fechaHora(p.fecha)}</td>
            <td>${esc(p.cliente || '—')}</td>
            <td>${esc(p.recetaNombre)}</td>
            <td>${p.cantidad}</td>
            <td><strong>${money(p.total)}</strong></td>
            <td class="text-success">${money(p.ganancia)}</td>
            <td class="text-end"><button type="button" class="btn btn-sm btn-outline-danger" data-action="presupuesto-delete" data-id="${p.id}" aria-label="Eliminar"><i class="bi bi-trash"></i></button></td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>
  `;
}
