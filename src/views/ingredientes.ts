import { currentUser, money, uid } from '../state';
import type { Ingrediente, IngredienteDraft } from '../types';
import { ingredienteCostoBase, UNIT_LABEL } from '../calc';
import { esc } from '../utils';

export function blankIngrediente(): IngredienteDraft {
  return { type: 'ingrediente', id: uid(), nombre: '', unidadCompra: 'kg', cantidadCompra: 1, precioCompra: 0, stockMinimo: 0 };
}

export function costoBaseLabel(ing: Ingrediente): string {
  const fam = ing.unidadCompra === 'unidad' ? 'unidad' : (ing.unidadCompra === 'l' || ing.unidadCompra === 'ml' ? 'ml' : 'g');
  return `${money(ingredienteCostoBase(ing))} / ${fam}`;
}

export function renderIngredienteForm(draft: IngredienteDraft): string {
  const esUnidad = draft.unidadCompra === 'unidad';
  const esEdicion = currentUser()!.ingredientes.some((i) => i.id === draft.id);
  return `
    <h1 class="h4 mb-3">${esEdicion ? 'Editar ingrediente' : 'Nuevo ingrediente'}</h1>
    <div class="card shadow-sm" data-bind-root="draft">
      <div class="card-body">
        <div class="row g-3">
          <div class="col-md-6">
            <label class="form-label">Nombre</label>
            <input type="text" class="form-control" data-bind="nombre" value="${esc(draft.nombre)}" placeholder="Ej: Harina 0000">
          </div>
          <div class="col-6 col-md-3">
            <label class="form-label">Cantidad comprada</label>
            <input type="number" min="0" step="any" class="form-control" data-bind="cantidadCompra" data-bind-type="number" value="${draft.cantidadCompra}">
          </div>
          <div class="col-6 col-md-3">
            <label class="form-label">Unidad</label>
            <select class="form-select" data-bind="unidadCompra">
              <option value="kg" ${draft.unidadCompra === 'kg' ? 'selected' : ''}>kg</option>
              <option value="g" ${draft.unidadCompra === 'g' ? 'selected' : ''}>g</option>
              <option value="l" ${draft.unidadCompra === 'l' ? 'selected' : ''}>l</option>
              <option value="ml" ${draft.unidadCompra === 'ml' ? 'selected' : ''}>ml</option>
              <option value="unidad" ${esUnidad ? 'selected' : ''}>unidad</option>
            </select>
          </div>
          <div class="col-md-6">
            <label class="form-label">Precio pagado por esa cantidad</label>
            <input type="number" min="0" step="any" class="form-control" data-bind="precioCompra" data-bind-type="number" value="${draft.precioCompra}">
          </div>
          <div class="col-md-6">
            <label class="form-label">Stock mínimo (en ${draft.unidadCompra})</label>
            <input type="number" min="0" step="any" class="form-control" data-bind="stockMinimo" data-bind-type="number" value="${draft.stockMinimo || 0}">
            <div class="form-text">Cuando el stock baje de este valor, te avisamos para reabastecer. 0 = sin alerta.</div>
          </div>
          <div class="col-md-6 d-flex align-items-end">
            <div class="alert alert-light border mb-0 py-2 w-100">
              Costo base: <strong>${costoBaseLabel(draft)}</strong>
            </div>
          </div>
        </div>
      </div>
      <div class="card-footer bg-white d-flex gap-2 justify-content-end">
        <button type="button" class="btn btn-outline-secondary" data-action="ingrediente-cancel">Cancelar</button>
        <button type="button" class="btn btn-success" data-action="ingrediente-save">Guardar</button>
      </div>
    </div>
  `;
}
