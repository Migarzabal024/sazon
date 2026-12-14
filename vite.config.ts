import { defineConfig } from 'vite';

// - Build web (GitHub Pages): https://<usuario>.github.io/sazon/  -> base '/sazon/'
// - Build "native" (Electron y Android/Capacitor): los archivos se abren desde el
//   propio equipo, así que las rutas deben ser relativas -> base './'
export default defineConfig(({ mode }) => ({
  base: mode === 'native' ? './' : '/sazon/',
}));
