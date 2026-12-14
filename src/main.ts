import '@fontsource-variable/fraunces/index.css';
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-sans/700.css';
import './styles/main.scss';
import 'bootstrap-icons/font/bootstrap-icons.css';
import { render } from './render';
import { wireEvents } from './events';
import { state } from './state';

render();
wireEvents();

// --- PWA: instalación en computadoras y modo sin conexión ---------------
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  state.installEvent = e as unknown as { prompt: () => Promise<void> };
  render();
});
window.addEventListener('appinstalled', () => {
  state.installed = true;
  state.installEvent = null;
  render();
});
if (window.matchMedia('(display-mode: standalone)').matches) state.installed = true;

// En las apps de escritorio/celular (build "native") los archivos ya viven en el equipo: no hace falta SW.
if ('serviceWorker' in navigator && !import.meta.env.VITE_NATIVE && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => { /* sin SW la app sigue funcionando */ });
  });
}
