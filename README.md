# 🥄 Sazón — Recetarios, cotización y control de stock para emprendedores gastronómicos

**Sazón** es una app para emprendedores y pequeños productores gastronómicos
(reposteros, cocineros, catering, food trucks, productores artesanales). Se
apoya en **tres pilares** que trabajan conectados:

| Pilar | Qué resuelve |
|---|---|
| 📖 **Recetarios** | Cargás y consultás tus recetas con sus ingredientes, el **rendimiento** que dan, tiempos y pasos. Podés **anotar modificaciones** de ingredientes, tiempos y todo lo de producción, y **producir un lote** directo desde la receta. |
| 🧾 **Cotización** | Llevás los **precios de compra** de materias primas e insumos (con proveedor e historial, detectando el más barato) y la **mano de obra**. Con eso Sazón calcula el costo y **cotiza un pedido** con tu margen, impuestos y comisiones. |
| 📦 **Control de stock** | Registrás **entradas y salidas** de insumos para tener siempre un registro real de lo que tenés, con **stock mínimo** y una **lista de reabastecimiento** con el costo estimado de reponer. |

Los tres están conectados: producir una receta **descuenta stock**; una compra
registrada con su precio **actualiza el costo** de la receta; y al cotizar un
pedido Sazón te avisa **qué insumos te faltan** y cuánto costaría reponerlos.

Es una **aplicación de escritorio y de celular** (Windows, Mac, Linux y Android),
de **uso local, sin usuario ni contraseña**: la instalás, abrís y trabajás, y
funciona **sin conexión**.

> **Estado: MVP funcional.** SPA en **TypeScript + Vite + Bootstrap 5**,
> desplegada automáticamente en **GitHub Pages**. Todavía no tiene backend: los
> datos se guardan en el navegador de tu equipo (ver
> [Estado y limitaciones](#estado-y-limitaciones)).

⬇️ **Descargas:** https://github.com/Migarzabal024/sazon/releases/latest
🌐 **Versión web de prueba:** https://migarzabal024.github.io/sazon/

<p align="center">
  <img src="screenshots/12-inicio.png" width="860" alt="Inicio con los tres pilares">
</p>

---

## Tabla de contenidos

- [Descargar e instalar](#descargar-e-instalar)
- [Instructivo de uso](#instructivo-de-uso)
- [Cómo correr el proyecto](#cómo-correr-el-proyecto)
- [Publicar una versión nueva](#publicar-una-versión-nueva-instaladores)
- [Despliegue de la versión web](#despliegue-de-la-versión-web)
- [Arquitectura y stack técnico](#arquitectura-y-stack-técnico)
- [Estructura del repo](#estructura-del-repo)
- [Cómo funciona el cálculo](#cómo-funciona-el-cálculo)
- [Estado y limitaciones](#estado-y-limitaciones)
- [Roadmap](#roadmap)

---

## Descargar e instalar

Entrá a **[Releases](https://github.com/Migarzabal024/sazon/releases/latest)** y bajá el archivo para tu equipo:

| Sistema | Archivo | Cómo instalar |
|---|---|---|
| 🪟 **Windows** | `Sazon-Instalador-Windows-x.y.z.exe` | Doble clic y seguí el asistente. También hay una versión `Portable` que no se instala. Si Windows muestra «protegió su PC», elegí *Más información → Ejecutar de todas formas* (la app no está firmada digitalmente). |
| 🍎 **Mac** | `Sazon-x.y.z-Mac-arm64.dmg` (Apple Silicon: M1 o posterior) o `-x64.dmg` (Intel) | Abrí el `.dmg` y arrastrá Sazón a Aplicaciones. La primera vez: clic derecho sobre la app → *Abrir*. |
| 🐧 **Linux** | `Sazon-x.y.z-Linux-x86_64.AppImage` o `.deb` | AppImage: `chmod +x` y ejecutarlo. Debian/Ubuntu: `sudo apt install ./Sazon-….deb`. |
| 🤖 **Android** | `Sazon-x.y.z-Android.apk` | Descargalo en el celular y abrilo. Android pedirá permitir «instalar apps de origen desconocido» para tu navegador o gestor de archivos. |
| 📱 **iPhone / iPad** | — | Apple solo permite instalar apps descargadas desde la App Store (requiere cuenta de desarrollador paga). Mientras tanto, abrí la versión web en Safari → *Compartir → Agregar a pantalla de inicio*. |

> Los datos quedan guardados **dentro de cada instalación** (en esa computadora
> o ese celular). No se sincronizan entre dispositivos todavía (ver
> [Roadmap](#roadmap)).

---

## Instructivo de uso

### 1. Instructivo de bienvenida

La primera vez que abrís la app aparece un carrusel de 6 pantallas que explica los
tres pilares y cómo se conectan. Se navega con la flechita (desliza de derecha
a izquierda) o se puede saltar.

<p align="center">
  <img src="screenshots/01-onboarding-pilares.png" width="420" alt="Bienvenida: los tres pilares">
  <img src="screenshots/02-onboarding-stock.png" width="420" alt="Instructivo: control de stock">
</p>

### 2. Sin usuario ni contraseña

Sazón es una app para usar **en tu propia computadora**, así que no pide
registro ni inicio de sesión: al terminar el instructivo entrás directo a tu
taller, y las veces siguientes la app abre sin pasos previos. Cada taller
nace con **57 ingredientes básicos precargados** (harina, azúcar, sal,
aceites, lácteos, condimentos…) sin precio, para que solo completes lo que
pagás. El instructivo queda disponible en el botón **«Ver instructivo»** del menú.

> 💡 **Para probar rápido:** en *Inicio* (o en *Configuración*) hacé clic en
> **«Cargar demo»**: se cargan 3 recetas, compras, stock y un presupuesto de
> ejemplo. Después se borran con **«Borrar datos de ejemplo»** sin tocar tus datos.

### 3. 📦 Control de stock

- **Existencias:** stock actual de cada insumo, stock mínimo y estado (OK, bajo
  mínimo, sin stock). Botones **Entrada**, **Salida** y **Ajuste** por insumo.
- **Entrada con compra:** si indicás proveedor y lo que pagaste, se guarda en
  el historial de precios y **actualiza el costo** del insumo.
- **Movimientos:** historial completo con fecha, motivo (compra, producción,
  merma, ajuste de inventario…) y nota.
- **Reabastecer:** lista de lo que está bajo el mínimo, con cantidad sugerida y
  costo estimado de reposición.

<p align="center">
  <img src="screenshots/06-stock-existencias.png" width="760" alt="Existencias">
  <img src="screenshots/07-stock-movimientos.png" width="760" alt="Movimientos de stock">
  <img src="screenshots/09-stock-reabastecer.png" width="760" alt="Lista de reabastecimiento">
</p>

### 4. 📖 Recetarios

Cargá la receta con ingredientes, **rendimiento**, tiempo, **mano de obra
(minutos)**, pasos y foto. El detalle muestra el costo por unidad, el stock
disponible de cada ingrediente, un **registro de anotaciones y modificaciones**
(con fecha) y el bloque **«Producir y descontar stock»**: elegís cuántos lotes
y Sazón registra una salida por cada insumo usado.

<p align="center">
  <img src="screenshots/05-receta-formulario.png" width="760" alt="Formulario de receta">
  <img src="screenshots/04-receta-detalle.png" width="760" alt="Detalle de receta con anotaciones y producción">
</p>

### 5. 🧾 Cotización

Cuatro pestañas:

- **Cotizar venta:** elegís receta, cantidad pedida y cliente; Sazón calcula el
  precio unitario sugerido según tu margen, impuestos y comisión del canal, el
  total del pedido, tu ganancia y **qué insumos te faltan**. Guardás el
  presupuesto.
- **Precios de compra:** por insumo, cotizaciones y compras de distintos
  proveedores; se marca la más barata y podés «usar este precio».
- **Mano de obra y costos:** definís el valor de la hora de trabajo; se suma a
  cada receta según sus minutos. También los costos indirectos (gas, luz, packaging…).
- **Rentabilidad:** compara qué recetas convienen más.

<p align="center">
  <img src="screenshots/08-cotizacion-precios.png" width="760" alt="Precios de compra">
  <img src="screenshots/11-mano-de-obra.png" width="760" alt="Mano de obra y costos">
  <img src="screenshots/10-cotizar-pedido.png" width="760" alt="Cotizar un pedido">
</p>

### 6. Configuración

Moneda, impuesto, margen por defecto, margen mínimo de alerta y canales de
venta con su comisión.

---

## Cómo correr el proyecto

Requiere [Node.js](https://nodejs.org/) 20 o superior.

```bash
git clone https://github.com/Migarzabal024/sazon.git
cd sazon
npm install

npm run dev            # versión web con recarga en vivo
npm run desktop        # compila y abre la app de escritorio (Electron)
npm run dist:desktop   # genera el instalador de TU sistema en release/
npm run build:native && npx cap sync android   # prepara el proyecto Android
npx cap open android   # ábrelo en Android Studio para generar/ejecutar el APK
```

---

## Publicar una versión nueva (instaladores)

Los instaladores se arman solos con GitHub Actions
(`.github/workflows/release.yml`). Para publicar una versión:

```bash
# 1. subí el número de "version" en package.json (ej. 1.1.0) y commiteá
git tag v1.1.0
git push origin v1.1.0
```

El workflow compila en paralelo **Windows, Mac, Linux y Android** y publica
todos los archivos en [Releases](https://github.com/Migarzabal024/sazon/releases).
También se puede lanzar a mano desde la pestaña *Actions → Instaladores → Run workflow*
(en ese caso deja los instaladores como artefactos descargables, sin crear release).

La versión web de prueba se sigue publicando sola en GitHub Pages en cada push a `main`.

---

## Despliegue de la versión web
El repo incluye un workflow de **GitHub Actions**
(`.github/workflows/deploy.yml`) que en cada push a `main`:

1. Instala dependencias (`npm ci`).
2. Compila el proyecto (`npm run build`), que corre `tsc` para chequear tipos
   y `vite build` para generar los estáticos en `dist/`.
3. Publica `dist/` en **GitHub Pages**.

**Paso único manual** (ya hecho para este repo, pero importante si lo cloná
para un fork propio): en GitHub, ir a **Settings → Pages** y elegir
**Source: GitHub Actions**. A partir de ahí, cada push a `main` despliega
solo, sin tocar nada más.

El `base` de Vite está configurado en `vite.config.ts` como `/sazon/`, que es
el path bajo el que GitHub Pages sirve este repo
(`https://<usuario>.github.io/sazon/`). Si se renombra el repo o se usa un
dominio propio, hay que actualizar ese valor.

---

## Arquitectura y stack técnico

- **TypeScript** de punta a punta, compilado y empaquetado con **Vite**.
- **Electron** (`electron/main.cjs`) envuelve el build en una app de escritorio
  para Windows/Mac/Linux, que se empaqueta con **electron-builder**. Sirve los
  archivos con un protocolo propio (`app://`) para tener un origen estable.
- **Capacitor** (`android/`) envuelve el mismo build en una app Android.
- El build "native" (`vite build --mode native`) usa rutas relativas y **fuentes
  incluidas en la app** (`@fontsource`), por eso funciona sin internet.
- **Bootstrap 5** como framework de UI, pero **retemado con Sass** (no con el
  celeste por defecto): la paleta de marca (verde `#2F4B3C`, dorado
  `#C7962E`, crema `#F7F3EA`) y la tipografía (Fraunces + IBM Plex Sans) se
  definen sobrescribiendo las variables de Sass de Bootstrap en
  `src/styles/_brand.scss` **antes** de importar `bootstrap/scss/bootstrap`,
  así que todos los componentes (botones, badges, formularios, focus rings)
  salen recoloreados de forma consistente.
- **Bootstrap Icons** para toda la iconografía.
- La app sigue un patrón de **render inmediato**: un único estado en memoria
  (`src/state.ts`) se vuelca a HTML en cada cambio (`src/render.ts`), y un
  solo listener delegado por tipo de evento (`src/events.ts`) interpreta
  atributos `data-action` / `data-bind` en el HTML generado. Por eso los
  modales, el offcanvas mobile y los toasts de Bootstrap se arman con sus
  clases CSS (`.show`, `.manual-show`) controladas por nuestro propio estado,
  **sin** usar las instancias JS de Bootstrap (`bootstrap.Modal`,
  `bootstrap.Offcanvas`, `bootstrap.Toast`) — esas asumen que el DOM que
  controlan no se recrea por fuera suyo, lo cual no es compatible con
  re-renderizar todo el árbol en cada cambio de estado.
- El carrusel del instructivo es la única parte que **no** se re-renderiza
  por completo en cada paso (`src/views/onboarding.ts` → `updateOnboardDOM`):
  muta directamente el nodo existente para que la transición CSS del
  deslizamiento se anime (si se recrea el nodo, el navegador no tiene un
  frame anterior del que partir).
- Persistencia en `localStorage` (`src/storage.ts`), con detección de
  almacenamiento bloqueado (modo privado / navegadores restringidos) y aviso
  en pantalla sin bloquear el uso de la app.

## Estructura del repo

```
sazon/
├── index.html                  # Entry point de Vite
├── vite.config.ts              # base: '/sazon/' para GitHub Pages
├── tsconfig.json
├── package.json
├── .github/workflows/deploy.yml   # versión web en GitHub Pages
├── .github/workflows/release.yml  # instaladores Win/Mac/Linux/Android en Releases
├── electron/main.cjs           # app de escritorio (Windows/Mac/Linux)
├── android/                    # proyecto Android (Capacitor)
├── capacitor.config.json
├── build/icon.png              # ícono para los instaladores
├── public/                     # manifest y service worker de la versión web
│   ├── manifest.webmanifest
│   ├── sw.js
│   └── icons/
├── src/
│   ├── main.ts                 # punto de entrada: primer render + wireEvents
│   ├── types.ts                # modelo de datos (Receta, Ingrediente, Config, etc.)
│   ├── calc.ts                  # lógica pura de costeo y cotización
│   ├── storage.ts              # localStorage: DB, sesión, detección de bloqueo
│   ├── state.ts                 # estado global en memoria + helpers (money, uid...)
│   ├── path.ts                  # helpers de binding genérico (getPath/setPath)
│   ├── photo.ts                 # redimensionado/compresión de fotos con canvas
│   ├── render.ts                 # render() principal, goto, showToast, persist
│   ├── events.ts                 # un único listener delegado: toda la lógica de acciones
│   ├── styles/
│   │   ├── _brand.scss          # variables de marca sobre Bootstrap (Sass)
│   │   └── main.scss            # @import bootstrap + estilos propios
│   └── views/                   # una función de render por pantalla
│       ├── onboarding.ts, auth.ts, shell.ts, shared.ts
│       ├── inicio.ts, recetario.ts, ingredientes.ts, config.ts
│       ├── stock.ts                 # pilar Control de stock
│       └── cotizador.ts, precios.ts, costos.ts, rentabilidad.ts   # pilar Cotización
├── legacy/
│   └── prototipo-original.html  # el prototipo de un solo archivo (HTML+CSS+JS) previo a esta reescritura, archivado como referencia
├── docs/
│   └── especificacion-mvp.md    # especificación funcional y técnica completa del MVP
├── screenshots/                 # capturas reales de la app usadas en este README
└── README.md
```

## Cómo funciona el cálculo

```
Costo directo    = Σ (cantidad de cada ingrediente × precio vigente del insumo)
Mano de obra     = minutos de la receta × valor de la hora ÷ 60
Costo indirecto  = Σ costos indirectos asignados a la receta
Costo por unidad = (Costo directo + Mano de obra + Costo indirecto) ÷ rendimiento

Stock de un insumo = Σ de sus movimientos (entradas +, salidas −, ajustes)

Precio de venta = (Costo por unidad + Ganancia deseada) ÷ (1 − % impuesto − % comisión del canal)
```

La app muestra tanto el **margen sobre el costo** (lo que gana en relación a
lo que gastó) como el **margen sobre el precio de venta** (lo que gana en
relación a lo que cobra), porque son dos lecturas distintas del mismo número
y confundirlas es un error común al poner precios. La implementación exacta
está en [`src/calc.ts`](src/calc.ts).

El detalle completo de reglas de negocio, modelo de datos y flujos está en
[`docs/especificacion-mvp.md`](docs/especificacion-mvp.md).

---

## Estado y limitaciones

Este es un **prototipo funcional**, pensado para validar el producto antes de
invertir en un backend propio. Concretamente:

- Todas las recetas/ingredientes/cotizaciones se
  guardan dentro de la app instalada (almacenamiento local) — **no viajan entre
  dispositivos**, y se pierden si se desinstala la app borrando sus datos.
- No hay cuentas ni contraseñas: quien abra la app en ese equipo ve esos datos.
- No hay registro de ventas reales todavía (solo cotización/simulación).

Ninguna de estas limitaciones afecta la lógica de costeo ni la experiencia
de uso — son, a propósito, lo último que falta antes de pasar a un backend
real.

## Roadmap

- [ ] Registro de ventas reales y comparación estimado vs. real.
- [ ] Exportar cotizaciones como imagen/PDF para compartir con clientes.
- [x] Control de stock de ingredientes (entradas, salidas, mínimos, reabastecer).
- [x] App de escritorio (Windows/Mac/Linux) y Android descargables.
- [ ] App de iPhone/iPad (requiere cuenta de desarrollador de Apple).
- [ ] Copia de seguridad (exportar/importar datos) y sincronización entre dispositivos.
- [ ] Instaladores firmados digitalmente (sin avisos de seguridad).
- [ ] Escalado de recetas (recalcular todo al producir el doble o la mitad).
- [ ] Roles de equipo (empleados con permisos limitados).
- [ ] Modo oscuro.

---

¿Encontraste un bug o tenés una idea para el producto? Abrí un
[issue](../../issues) en este repositorio.
