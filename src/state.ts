import type { Database, User, Draft, ViewName, TabCot, TabStock, Receta, Ingrediente, CostoIndirecto, ConfirmDeleteInfo } from './types';
import { loadDB, loadSession, migrateDB } from './storage';
import { CURRENCIES, uid as makeUid } from './utils';
import { recetaCostos } from './calc';

export const ONBOARDING_SLIDES: { icon: string; title: string; body: string }[] = [
  { icon: 'bi-stars', title: 'Bienvenido/a a Sazón', body: 'La herramienta de gestión para emprendedores y pequeños productores gastronómicos. Tres pilares: Recetarios, Cotización y Control de stock.' },
  { icon: 'bi-journal-richtext', title: 'Recetarios', body: 'Cargá tus recetas con ingredientes, rendimiento, tiempos y pasos. Anotá cada modificación que hagas y mirá cuánto cuesta producirlas.' },
  { icon: 'bi-receipt-cutoff', title: 'Cotización', body: 'Registrá los precios de compra de tus materias primas e insumos (y de distintos proveedores), sumá tu mano de obra y obtené el precio de venta de cada pedido.' },
  { icon: 'bi-box-seam', title: 'Control de stock', body: 'Registrá entradas y salidas de tus insumos para saber qué tenés de verdad, recibir alertas de mínimo y armar tu lista de reabastecimiento.' },
  { icon: 'bi-diagram-3', title: 'Todo conectado', body: 'Cuando producís una receta, Sazón descuenta los insumos del stock. Cuando comprás, actualiza el precio de tus costos. Un dato, tres usos.' },
  { icon: 'bi-pc-display', title: 'En tu computadora y en tu celular', body: 'Sazón se instala como aplicación en Windows, Mac, Linux y Android, y funciona sin internet. Tus datos se guardan en tu equipo.' },
];

export type AuthScreen = 'onboarding' | 'auth';
export type AuthMode = 'login' | 'registro';

// Uso local: sin usuario ni contraseña. Si hay una sola cuenta (o ninguna, que se
// crea al terminar el instructivo) se entra directo. Solo si quedaron varias
// cuentas de versiones anteriores se muestra el selector de acceso.
function autoSession(db: Database, saved: string | null): string | null {
  const names = Object.keys(db.users);
  if (saved && db.users[saved]) return saved;
  return names.length === 1 ? names[0] : null;
}

class AppState {
  db: Database = loadDB();
  session: string | null = autoSession(loadDB(), loadSession());

  // Solo se consulta una vez que hay sesión iniciada (ver render() en main.ts).
  view: ViewName = 'inicio';
  authMode: AuthMode = 'login';
  authError = '';
  drawerOpen = false;
  draft: Draft = null;
  confirmDelete: ConfirmDeleteInfo | null = null;
  toastMsg: string | null = null;
  toastTimer: ReturnType<typeof setTimeout> | null = null;

  authScreen: AuthScreen = Object.keys(this.db.users).length === 0 ? 'onboarding' : 'auth';
  onboardStep = 0;
  tourModalOpen = false;
  ui = {
    ingFiltro: '',
    movFiltro: '',
    tabCot: 'cotizar' as TabCot,
    tabStock: 'existencias' as TabStock,
    recetaVerId: null as string | null,
    lotes: 1,
    precioIns: null as string | null,
    nuevaNota: '',
  };

  installEvent: { prompt: () => Promise<void> } | null = null;
  installed = false;

  cotizador = {
    recetaId: null as string | null,
    margen: null as number | null,
    modoMargen: null as 'costo' | 'venta' | null,
    canalId: null as string | null,
    impuesto: null as number | null,
    precioManual: '' as string,
    cantidad: 1,
    cliente: '',
  };
}

export const state = new AppState();
migrateDB(state.db);

export function uid(): string {
  return makeUid();
}

export function currentUser(): User | null {
  return state.session ? state.db.users[state.session] ?? null : null;
}

export function currencySymbol(): string {
  const u = currentUser();
  if (!u) return '$';
  if (u.config.monedaCode === 'OTRA') return u.config.monedaSimboloCustom || '$';
  const c = CURRENCIES.find((c) => c.code === u.config.monedaCode);
  return c ? c.symbol : '$';
}

export function money(n: number | null | undefined): string {
  if (n === null || n === undefined || isNaN(n)) return currencySymbol() + ' —';
  const formatted = Math.abs(n).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (n < 0 ? '-' : '') + currencySymbol() + ' ' + formatted;
}

export function userRecetas(): Receta[] { return currentUser()?.recetas ?? []; }
export function userIngredientes(): Ingrediente[] { return currentUser()?.ingredientes ?? []; }
export function userCostos(): CostoIndirecto[] { return currentUser()?.costosIndirectos ?? []; }

export function resetUi(): void {
  state.ui = { ingFiltro: '', movFiltro: '', tabCot: 'cotizar', tabStock: 'existencias', recetaVerId: null, lotes: 1, precioIns: null, nuevaNota: '' };
}

/** Costos de una receta con la mano de obra configurada en la cuenta. */
export function costosDe(r: Receta) {
  const u = currentUser()!;
  return recetaCostos(r, u.ingredientes, u.costosIndirectos, u.config.costoHoraManoObra);
}
