import { state, currentUser, money, uid, costosDe } from '../state';
import type { RecetaDraft, Receta } from '../types';
import {
  ingredienteCostoBase, FAMILY_UNITS, UNIT_FAMILY, UNIT_LABEL, UNIT_TO_BASE,
  stockMap, formatCantidad, requerimientos,
} from '../calc';
import { CATEGORIAS, esc, fechaHora } from '../utils';
import { emptyState } from './shared';

export function blankReceta(): RecetaDraft {
  return {
    type: 'receta',
    id: uid(),
    nombre: '',
    categoria: CATEGORIAS[0],
    fotoDataUrl: '',
    tiempoPrep: '',
    rendimientoCantidad: 1,
    rendimientoUnidad: 'unidades',
    ingredientes: [],
    indirectos: [],
    pasos: [''],
    notas: '',
    manoObraMin: 0,
    anotaciones: [],
  };
}

export function renderRecetario(): string {
  const u = currentUser();
  if (!u) return '';

  if (state.draft && state.draft.type === 'receta') return renderRecetaForm(state.draft);
  if (state.ui.recetaVerId) {
    const r = u.recetas.find((x) => x.id === state.ui.recetaVerId);
    if (r) return renderRecetaDetalle(r);
    state.ui.recetaVerId = null;
  }

  const list = u.recetas;
  return `
    <div class="d-flex align-items-center justify-content-between mb-3">
      <h1 class="h3 mb-0">Recetarios</h1>
      <button type="button" class="btn btn-success" data-action="receta-new"><i class="bi bi-plus-lg me-1"></i>Nueva receta</button>
    </div>
    <p class="text-muted">Tus recetas con los ingredientes que necesitan y el rendimiento que dan. Tocá una para ver el detalle, anotar cambios o registrar una producción.</p>
    ${list.length === 0 ? emptyState('bi-journal-plus', 'Todavía no cargaste ninguna receta. ¡Empezá con la primera!') : `
      <div class="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xl-4 g-3">
        ${list.map((r) => {
          const costos = costosDe(r);
          return `
          <div class="col">
            <div class="card h-100 shadow-sm cursor-pointer" data-action="receta-ver" data-id="${r.id}">
              ${r.fotoDataUrl ? `<img src="${r.fotoDataUrl}" class="receta-photo" alt="${esc(r.nombre)}">` : `<div class="receta-photo-placeholder"><i class="bi bi-image"></i></div>`}
              <div class="card-body">
                <h3 class="h6 mb-1">${esc(r.nombre)}</h3>
                <span class="badge text-bg-light mb-2">${esc(r.categoria || 'Sin categoría')}</span>
                <div class="small text-muted">Rinde ${r.rendimientoCantidad} ${esc(r.rendimientoUnidad)}</div>
                <div class="small text-muted">${r.ingredientes.length} ingrediente${r.ingredientes.length === 1 ? '' : 's'} · costo/unidad <strong class="text-body">${money(costos.costoPorUnidad)}</strong></div>
              </div>
              <div class="card-footer bg-white d-flex gap-2 justify-content-end">
                <button type="button" class="btn btn-sm btn-outline-secondary" data-action="receta-edit" data-id="${r.id}" aria-label="Editar"><i class="bi bi-pencil"></i></button>
                <button type="button" class="btn btn-sm btn-outline-danger" data-action="receta-delete" data-id="${r.id}" aria-label="Eliminar"><i class="bi bi-trash"></i></button>
              </div>
            </div>
          </div>
        `;}).join('')}
      </div>
    `}
  `;
}

// ---------------------------------------------------------------------
// Detalle de receta: ingredientes, rendimiento, producción y anotaciones
// ---------------------------------------------------------------------

function renderRecetaDetalle(r: Receta): string {
  const u = currentUser()!;
  const costos = costosDe(r);
  const stock = stockMap(u.movimientos);
  const lotes = Math.max(0, state.ui.lotes || 0);
  const reqs = requerimientos(r, lotes);
  const faltantes = reqs.filter((q) => (stock[q.ingredienteId] || 0) < q.base - 1e-9);

  const lineas = r.ingredientes.map((l) => {
    const ing = u.ingredientes.find((i) => i.id === l.ingredienteId);
    if (!ing) return '';
    const base = (l.cantidad || 0) * UNIT_TO_BASE[l.unidad];
    const costoLinea = base * ingredienteCostoBase(ing);
    const disp = stock[ing.id] || 0;
    const fam = UNIT_FAMILY[ing.unidadCompra];
    return `<tr>
      <td>${esc(ing.nombre)}</td>
      <td>${l.cantidad} ${UNIT_LABEL[l.unidad]}</td>
      <td>${ing.precioCompra ? money(costoLinea) : '<span class="badge text-bg-warning">Sin precio</span>'}</td>
      <td class="${disp < base ? 'text-danger' : 'text-success'}">${formatCantidad(disp, fam)}</td>
    </tr>`;
  }).join('');

  const reqRows = reqs.map((q) => {
    const ing = u.ingredientes.find((i) => i.id === q.ingredienteId);
    if (!ing) return '';
    const fam = UNIT_FAMILY[ing.unidadCompra];
    const disp = stock[ing.id] || 0;
    const falta = disp < q.base - 1e-9;
    return `<tr class="${falta ? 'table-danger' : ''}">
      <td>${esc(ing.nombre)}</td><td>${formatCantidad(q.base, fam)}</td><td>${formatCantidad(disp, fam)}</td>
      <td>${falta ? `<span class="badge text-bg-danger">Faltan ${formatCantidad(q.base - disp, fam)}</span>` : '<span class="badge text-bg-success">OK</span>'}</td>
    </tr>`;
  }).join('');

  return `
    <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
      <button type="button" class="btn btn-sm btn-outline-secondary" data-action="receta-volver"><i class="bi bi-arrow-left me-1"></i>Recetarios</button>
      <div class="d-flex gap-2">
        <button type="button" class="btn btn-sm btn-outline-success" data-action="receta-cotizar" data-id="${r.id}"><i class="bi bi-receipt-cutoff me-1"></i>Cotizar</button>
        <button type="button" class="btn btn-sm btn-success" data-action="receta-edit" data-id="${r.id}"><i class="bi bi-pencil me-1"></i>Editar</button>
        <button type="button" class="btn btn-sm btn-outline-danger" data-action="receta-delete" data-id="${r.id}" aria-label="Eliminar"><i class="bi bi-trash"></i></button>
      </div>
    </div>

    <div class="row g-3 mb-3">
      <div class="col-md-4">
        ${r.fotoDataUrl ? `<img src="${r.fotoDataUrl}" class="receta-photo rounded shadow-sm" alt="${esc(r.nombre)}">` : `<div class="receta-photo-placeholder rounded"><i class="bi bi-image"></i></div>`}
      </div>
      <div class="col-md-8">
        <h1 class="h3 mb-1">${esc(r.nombre)}</h1>
        <span class="badge text-bg-light mb-3">${esc(r.categoria || 'Sin categoría')}</span>
        <div class="row g-2">
          <div class="col-6 col-lg-3"><div class="border rounded p-2 bg-white h-100"><div class="small text-muted">Rendimiento</div><strong>${r.rendimientoCantidad} ${esc(r.rendimientoUnidad)}</strong></div></div>
          <div class="col-6 col-lg-3"><div class="border rounded p-2 bg-white h-100"><div class="small text-muted">Tiempo de preparación</div><strong>${esc(r.tiempoPrep) || '—'}</strong></div></div>
          <div class="col-6 col-lg-3"><div class="border rounded p-2 bg-white h-100"><div class="small text-muted">Mano de obra</div><strong>${r.manoObraMin ? r.manoObraMin + ' min' : '—'}</strong></div></div>
          <div class="col-6 col-lg-3"><div class="border rounded p-2 bg-white h-100"><div class="small text-muted">Costo por unidad</div><strong class="text-success">${money(costos.costoPorUnidad)}</strong></div></div>
        </div>
      </div>
    </div>

    <div class="row g-3">
      <div class="col-lg-7">
        <div class="card shadow-sm mb-3">
          <div class="card-header bg-white fw-semibold">Ingredientes para un lote (rinde ${r.rendimientoCantidad} ${esc(r.rendimientoUnidad)})</div>
          ${r.ingredientes.length === 0 ? '<div class="card-body text-muted">Esta receta no tiene ingredientes cargados.</div>' : `
          <div class="table-responsive"><table class="table table-sm align-middle mb-0">
            <thead><tr><th>Ingrediente</th><th>Cantidad</th><th>Costo</th><th>En stock</th></tr></thead>
            <tbody>${lineas}</tbody>
          </table></div>`}
        </div>

        ${r.pasos.some((p) => p.trim()) ? `
        <div class="card shadow-sm mb-3">
          <div class="card-header bg-white fw-semibold">Preparación</div>
          <div class="card-body"><ol class="mb-0 ps-3">${r.pasos.filter((p) => p.trim()).map((p) => `<li class="mb-1">${esc(p)}</li>`).join('')}</ol></div>
        </div>` : ''}

        ${r.notas.trim() ? `<div class="card shadow-sm mb-3"><div class="card-header bg-white fw-semibold">Notas</div><div class="card-body">${esc(r.notas)}</div></div>` : ''}

        <div class="card shadow-sm mb-3" data-bind-root="ui">
          <div class="card-header bg-white fw-semibold">Anotaciones y modificaciones</div>
          <div class="card-body">
            <p class="small text-muted">Dejá registro de cada cambio que hagas (ingredientes, tiempos, temperaturas, resultados...).</p>
            <div class="input-group mb-3">
              <textarea class="form-control" rows="2" data-bind="nuevaNota" placeholder="Ej: Bajé la manteca a 200 g y quedó menos grasosa">${esc(state.ui.nuevaNota)}</textarea>
              <button type="button" class="btn btn-success" data-action="receta-nota-add" data-id="${r.id}">Agregar</button>
            </div>
            ${r.anotaciones.length === 0 ? '<div class="text-muted small">Todavía no hay anotaciones.</div>' : [...r.anotaciones].map((a, i) => ({ a, i })).reverse().map(({ a, i }) => `
              <div class="border-start border-3 border-success ps-3 mb-2 d-flex justify-content-between gap-2">
                <div><div class="small text-muted">${fechaHora(a.fecha)}</div>${esc(a.texto)}</div>
                <button type="button" class="btn btn-sm btn-outline-secondary align-self-start" data-action="receta-nota-del" data-id="${r.id}" data-index="${i}" aria-label="Borrar anotación"><i class="bi bi-x-lg"></i></button>
              </div>`).join('')}
          </div>
        </div>
      </div>

      <div class="col-lg-5">
        <div class="card shadow-sm mb-3">
          <div class="card-header bg-white fw-semibold">Costo de producción</div>
          <div class="card-body small">
            <div class="d-flex justify-content-between mb-1"><span>Ingredientes (lote)</span><strong>${money(costos.directoTotal)}</strong></div>
            <div class="d-flex justify-content-between mb-1"><span>Ingredientes por unidad</span><strong>${money(costos.directoPorUnidad)}</strong></div>
            <div class="d-flex justify-content-between mb-1"><span>Mano de obra por unidad</span><strong>${money(costos.manoObraPorUnidad)}</strong></div>
            <div class="d-flex justify-content-between mb-2"><span>Costos indirectos por unidad</span><strong>${money(costos.indirectoPorUnidad)}</strong></div>
            <hr class="my-2">
            <div class="d-flex justify-content-between"><span>Costo total por unidad</span><strong class="text-success">${money(costos.costoPorUnidad)}</strong></div>
          </div>
        </div>

        <div class="card shadow-sm" data-bind-root="ui">
          <div class="card-header bg-white fw-semibold"><i class="bi bi-box-seam me-1"></i>Producir y descontar stock</div>
          <div class="card-body">
            <label class="form-label">Cantidad de lotes a producir</label>
            <div class="input-group mb-2">
              <input type="number" min="0" step="any" class="form-control" data-bind="lotes" data-bind-type="number" value="${state.ui.lotes}">
              <span class="input-group-text">= ${Math.round(lotes * r.rendimientoCantidad * 100) / 100} ${esc(r.rendimientoUnidad)}</span>
            </div>
            ${reqs.length ? `<div class="table-responsive"><table class="table table-sm align-middle small">
              <thead><tr><th>Insumo</th><th>Necesario</th><th>Hay</th><th></th></tr></thead><tbody>${reqRows}</tbody></table></div>` : '<p class="text-muted small">La receta no tiene ingredientes.</p>'}
            ${faltantes.length ? `<div class="alert alert-warning py-2 small"><i class="bi bi-exclamation-triangle me-1"></i>Te faltan insumos para ${lotes} lote${lotes === 1 ? '' : 's'}. Si producís igual, el stock quedará en negativo para revisar.</div>` : ''}
            <button type="button" class="btn btn-success w-100" data-action="receta-producir" data-id="${r.id}" ${lotes > 0 && reqs.length ? '' : 'disabled'}>
              <i class="bi bi-check2-circle me-1"></i>Registrar producción
            </button>
            <div class="form-text">Registra una salida de stock por cada insumo usado.</div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ---------------------------------------------------------------------
// Formulario
// ---------------------------------------------------------------------

function ingredienteLineaRow(draft: RecetaDraft, index: number): string {
  const u = currentUser()!;
  const line = draft.ingredientes[index];
  const ing = u.ingredientes.find((i) => i.id === line.ingredienteId);
  const family = ing ? UNIT_FAMILY[ing.unidadCompra] : 'peso';
  const unitOptions = FAMILY_UNITS[family];
  return `
    <div class="row g-2 align-items-center mb-2">
      <div class="col-12 col-md-5">
        <select class="form-select form-select-sm" data-bind="ingredientes[${index}].ingredienteId" data-autounit-path="ingredientes[${index}].unidad">
          <option value="">Elegí un ingrediente...</option>
          ${u.ingredientes.map((i) => `<option value="${i.id}" ${i.id === line.ingredienteId ? 'selected' : ''}>${esc(i.nombre)}</option>`).join('')}
        </select>
      </div>
      <div class="col-5 col-md-3">
        <input type="number" min="0" step="any" class="form-control form-control-sm" data-bind="ingredientes[${index}].cantidad" data-bind-type="number" value="${line.cantidad}" placeholder="Cantidad">
      </div>
      <div class="col-5 col-md-3">
        <select class="form-select form-select-sm" data-bind="ingredientes[${index}].unidad">
          ${unitOptions.map((o) => `<option value="${o}" ${o === line.unidad ? 'selected' : ''}>${UNIT_LABEL[o]}</option>`).join('')}
        </select>
      </div>
      <div class="col-2 col-md-1 text-end">
        <button type="button" class="btn btn-sm btn-outline-danger" data-action="receta-remove-ingrediente-linea" data-index="${index}"><i class="bi bi-x-lg"></i></button>
      </div>
    </div>
  `;
}

export function renderRecetaForm(draft: RecetaDraft): string {
  const u = currentUser()!;
  const costos = costosDe(draft);
  const esEdicion = u.recetas.some((r) => r.id === draft.id);

  return `
    <h1 class="h4 mb-3">${esEdicion ? 'Editar receta' : 'Nueva receta'}</h1>
    <div data-bind-root="draft">
      <div class="row g-3">
        <div class="col-lg-8">
          <div class="card shadow-sm mb-3">
            <div class="card-body">
              <div class="row g-3">
                <div class="col-md-8">
                  <label class="form-label">Nombre de la receta</label>
                  <input type="text" class="form-control" data-bind="nombre" value="${esc(draft.nombre)}" placeholder="Ej: Medialunas de manteca">
                </div>
                <div class="col-md-4">
                  <label class="form-label">Categoría</label>
                  <select class="form-select" data-bind="categoria">
                    ${CATEGORIAS.map((c) => `<option value="${c}" ${c === draft.categoria ? 'selected' : ''}>${c}</option>`).join('')}
                  </select>
                </div>
                <div class="col-6 col-md-3">
                  <label class="form-label">Rendimiento</label>
                  <input type="number" min="0" step="any" class="form-control" data-bind="rendimientoCantidad" data-bind-type="number" value="${draft.rendimientoCantidad}">
                </div>
                <div class="col-6 col-md-3">
                  <label class="form-label">Unidad</label>
                  <input type="text" class="form-control" data-bind="rendimientoUnidad" value="${esc(draft.rendimientoUnidad)}" placeholder="unidades, porciones...">
                </div>
                <div class="col-6 col-md-3">
                  <label class="form-label">Tiempo de preparación</label>
                  <input type="text" class="form-control" data-bind="tiempoPrep" value="${esc(draft.tiempoPrep)}" placeholder="Ej: 2 h 30 min">
                </div>
                <div class="col-6 col-md-3">
                  <label class="form-label">Mano de obra (min)</label>
                  <input type="number" min="0" step="any" class="form-control" data-bind="manoObraMin" data-bind-type="number" value="${draft.manoObraMin}">
                </div>
                <div class="col-12">
                  <label class="form-label">Foto</label>
                  <input type="file" accept="image/*" class="form-control" data-action="receta-photo-input">
                  ${draft.fotoDataUrl ? `<img src="${draft.fotoDataUrl}" class="receta-photo mt-2 rounded" style="max-width:220px" alt="">` : ''}
                </div>
              </div>
            </div>
          </div>

          <div class="card shadow-sm mb-3">
            <div class="card-header bg-white fw-semibold">Ingredientes (para un lote)</div>
            <div class="card-body">
              ${draft.ingredientes.length === 0 ? '<p class="text-muted mb-2">Todavía no agregaste ingredientes.</p>' : draft.ingredientes.map((_, i) => ingredienteLineaRow(draft, i)).join('')}
              <button type="button" class="btn btn-sm btn-outline-success mt-1" data-action="receta-add-ingrediente-linea"><i class="bi bi-plus-lg me-1"></i>Agregar ingrediente</button>
            </div>
          </div>

          <div class="card shadow-sm mb-3">
            <div class="card-header bg-white fw-semibold">Costos indirectos asignados</div>
            <div class="card-body">
              ${u.costosIndirectos.length === 0 ? '<p class="text-muted mb-0">No cargaste costos indirectos todavía (los podés sumar desde Cotización → Mano de obra y costos).</p>' : u.costosIndirectos.map((c) => `
                <div class="form-check">
                  <input class="form-check-input" type="checkbox" id="ci-${c.id}" data-action="toggle-indirecto" data-id="${c.id}" ${draft.indirectos.includes(c.id) ? 'checked' : ''}>
                  <label class="form-check-label" for="ci-${c.id}">${esc(c.nombre)} — ${money(c.monto)} (${c.modo === 'porLote' ? 'por lote' : 'por unidad'})</label>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="card shadow-sm mb-3">
            <div class="card-header bg-white fw-semibold">Pasos de preparación</div>
            <div class="card-body">
              ${draft.pasos.map((p, i) => `
                <div class="input-group mb-2">
                  <span class="input-group-text">${i + 1}</span>
                  <textarea class="form-control" rows="1" data-bind="pasos[${i}]" placeholder="Describí este paso...">${esc(p)}</textarea>
                  <button type="button" class="btn btn-outline-danger" data-action="receta-remove-paso" data-index="${i}"><i class="bi bi-x-lg"></i></button>
                </div>
              `).join('')}
              <button type="button" class="btn btn-sm btn-outline-success" data-action="receta-add-paso"><i class="bi bi-plus-lg me-1"></i>Agregar paso</button>
            </div>
          </div>

          <div class="card shadow-sm mb-3">
            <div class="card-header bg-white fw-semibold">Notas</div>
            <div class="card-body">
              <textarea class="form-control" rows="2" data-bind="notas" placeholder="Notas, variantes, tips...">${esc(draft.notas)}</textarea>
            </div>
          </div>
        </div>

        <div class="col-lg-4">
          <div class="card shadow-sm" style="position:sticky; top:1rem;">
            <div class="card-header bg-white fw-semibold">Costo de producción</div>
            <div class="card-body">
              <div class="d-flex justify-content-between small mb-1"><span>Ingredientes (lote)</span><strong>${money(costos.directoTotal)}</strong></div>
              <div class="d-flex justify-content-between small mb-1"><span>Ingredientes por unidad</span><strong>${money(costos.directoPorUnidad)}</strong></div>
              <div class="d-flex justify-content-between small mb-1"><span>Mano de obra por unidad</span><strong>${money(costos.manoObraPorUnidad)}</strong></div>
              <div class="d-flex justify-content-between small mb-2"><span>Indirectos por unidad</span><strong>${money(costos.indirectoPorUnidad)}</strong></div>
              <hr>
              <div class="d-flex justify-content-between"><span>Costo total por unidad</span><strong class="text-success">${money(costos.costoPorUnidad)}</strong></div>
              ${u.config.costoHoraManoObra ? '' : '<div class="form-text mt-2">Definí tu costo por hora en Cotización → Mano de obra y costos para incluir la mano de obra.</div>'}
            </div>
          </div>
        </div>
      </div>

      <div class="d-flex gap-2 justify-content-end mt-3 mb-5">
        <button type="button" class="btn btn-outline-secondary" data-action="receta-cancel">Cancelar</button>
        <button type="button" class="btn btn-success" data-action="receta-save">Guardar receta</button>
      </div>
    </div>
  `;
}
