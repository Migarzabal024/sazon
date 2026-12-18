import { currentUser, money, state, costosDe } from '../state';
import { stockMap, estadoStock, formatCantidad, UNIT_FAMILY } from '../calc';
import { esc, timeAgo, fechaHora } from '../utils';
import { emptyState } from './shared';

export function renderInicio(): string {
  const u = currentUser();
  if (!u) return '';

  const stock = stockMap(u.movimientos);
  const nAlertas = u.ingredientes.filter((i) => ['sin', 'bajo', 'negativo'].includes(estadoStock(i, stock[i.id] || 0))).length;
  const sinPrecio = u.ingredientes.filter((i) => !i.precioCompra).length;
  const conPrecio = u.ingredientes.length - sinPrecio;
  const recientes = [...u.recetas].slice(-3).reverse();
  const ultimosMov = [...u.movimientos].reverse().slice(0, 5);

  const sinDatos = u.recetas.length === 0;
  const savedLine = (u.meta && u.meta.lastSavedAt)
    ? `Guardado ${timeAgo(u.meta.lastSavedAt)} en este equipo.`
    : `Todavía no guardaste nada en este equipo. En cuanto cargues una receta o un movimiento de stock, va a quedar guardado acá.`;

  const pilar = (icon: string, titulo: string, view: string, lineas: string, cta: string) => `
    <div class="col-md-4">
      <div class="card shadow-sm h-100 cursor-pointer" data-action="nav" data-view="${view}">
        <div class="card-body">
          <div class="d-flex align-items-center gap-2 mb-2">
            <span class="onboard-icon m-0" style="width:44px;height:44px;font-size:1.3rem;background:rgba(47,75,60,.1);color:#2F4B3C"><i class="bi ${icon}"></i></span>
            <h2 class="h5 mb-0">${titulo}</h2>
          </div>
          <div class="small">${lineas}</div>
        </div>
        <div class="card-footer bg-white small text-success fw-semibold">${cta} <i class="bi bi-arrow-right"></i></div>
      </div>
    </div>`;

  return `
    <h1 class="h3 mb-1">¡Hola! Este es tu taller</h1>
    ${sinDatos ? `<div class="alert alert-warning d-flex flex-wrap align-items-center gap-2 justify-content-between mb-3">
      <div><strong>¿Querés probar la app?</strong> Cargá recetas, compras y stock de ejemplo para recorrer todas las pantallas. Después los borrás con un clic.</div>
      <button type="button" class="btn btn-success btn-sm" data-action="demo-load"><i class="bi bi-play-circle me-1"></i>Cargar demo</button>
    </div>` : ''}
    <div class="alert alert-light border small mb-4"><i class="bi bi-hdd me-1"></i>${savedLine}</div>

    <div class="row g-3 mb-4">
      ${pilar('bi-journal-richtext', 'Recetarios', 'recetario',
        `<div><strong>${u.recetas.length}</strong> receta${u.recetas.length === 1 ? '' : 's'} cargada${u.recetas.length === 1 ? '' : 's'}</div>
         <div class="text-muted">Ingredientes, rendimiento, tiempos y anotaciones.</div>`, 'Abrir recetarios')}
      ${pilar('bi-receipt-cutoff', 'Cotización', 'cotizador',
        `<div><strong>${conPrecio}</strong> de ${u.ingredientes.length} insumos con precio${sinPrecio ? ` · <span class="text-warning-emphasis">${sinPrecio} sin precio</span>` : ''}</div>
         <div class="text-muted">${u.presupuestos.length} presupuesto${u.presupuestos.length === 1 ? '' : 's'} guardado${u.presupuestos.length === 1 ? '' : 's'}. Mano de obra: ${money(u.config.costoHoraManoObra)}/hora.</div>`, 'Cotizar')}
      ${pilar('bi-box-seam', 'Control de stock', 'stock',
        nAlertas > 0
          ? `<div><strong class="text-danger">${nAlertas}</strong> insumo${nAlertas === 1 ? '' : 's'} para reabastecer o revisar</div><div class="text-muted">${u.movimientos.length} movimientos registrados.</div>`
          : `<div><strong>${u.movimientos.length}</strong> movimientos registrados</div><div class="text-muted">Sin alertas de stock por ahora.</div>`, 'Ver stock')}
    </div>

    <div class="row g-4">
      <div class="col-lg-7">
        <div class="d-flex align-items-center justify-content-between mb-2">
          <h2 class="h5 mb-0">Recetas recientes</h2>
          <button type="button" class="btn btn-sm btn-success" data-action="receta-new"><i class="bi bi-plus-lg me-1"></i>Nueva receta</button>
        </div>
        ${recientes.length === 0 ? emptyState('bi-journal-plus', 'Todavía no cargaste ninguna receta.') : `
          <div class="row row-cols-1 row-cols-sm-3 g-3">
            ${recientes.map((r) => `
              <div class="col">
                <div class="card h-100 shadow-sm cursor-pointer" data-action="receta-ver" data-id="${r.id}">
                  ${r.fotoDataUrl ? `<img src="${r.fotoDataUrl}" class="receta-photo" alt="${esc(r.nombre)}">` : `<div class="receta-photo-placeholder"><i class="bi bi-image"></i></div>`}
                  <div class="card-body">
                    <h3 class="h6 mb-1">${esc(r.nombre)}</h3>
                    <div class="small text-muted">Costo/unidad ${money(costosDe(r).costoPorUnidad)}</div>
                  </div>
                </div>
              </div>`).join('')}
          </div>`}
      </div>
      <div class="col-lg-5">
        <h2 class="h5 mb-2">Últimos movimientos de stock</h2>
        ${ultimosMov.length === 0 ? emptyState('bi-arrow-left-right', 'Todavía no registraste movimientos.') : `
          <ul class="list-group shadow-sm">
            ${ultimosMov.map((m) => {
              const ing = u.ingredientes.find((i) => i.id === m.ingredienteId);
              const fam = ing ? UNIT_FAMILY[ing.unidadCompra] : 'peso';
              return `<li class="list-group-item d-flex justify-content-between align-items-center">
                <div><div>${esc(ing?.nombre || '(insumo eliminado)')}</div><div class="small text-muted">${fechaHora(m.fecha)} · ${esc(m.motivo)}</div></div>
                <strong class="${m.cantidad < 0 ? 'text-danger' : 'text-success'}">${m.cantidad > 0 ? '+' : '−'}${formatCantidad(Math.abs(m.cantidad), fam)}</strong>
              </li>`;
            }).join('')}
          </ul>`}
      </div>
    </div>
  `;
}
