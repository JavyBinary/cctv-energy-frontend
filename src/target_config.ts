// Единый HTTPS-прокси Vite в локальной сети (npm run dev:https):
// проксирует /api и /static на FastAPI, /media — на MinIO.
// Узнать актуальный IP на macOS: ipconfig getifaddr en0
export const lan_host = '192.168.1.25';

export const proxy_addr = `https://${lan_host}:5173`;
export const api_proxy_addr = proxy_addr;
export const img_proxy_addr = proxy_addr;

// Признак запуска внутри нативного окна Tauri
export const target_tauri =
  typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

// В браузере (npm run dev) запросы идут на текущий origin через прокси Vite,
// в Tauri — через единый HTTPS-прокси Vite.
export const dest_api = target_tauri ? proxy_addr : '';
export const dest_img = target_tauri ? proxy_addr : '';
const rawBase = import.meta.env?.BASE_URL || '/';
export const dest_root = target_tauri || rawBase === './' ? '/' : rawBase;
