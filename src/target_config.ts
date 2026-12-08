// Адреса бэкенда и MinIO в локальной сети (не localhost).
// В собранном приложении Tauri нет сервера Vite с прокси, поэтому запросы идут напрямую на LAN IP.
// Узнать актуальный IP на macOS: ipconfig getifaddr en0
export const lan_host = '192.168.1.25';

export const api_proxy_addr = `http://${lan_host}:8000`;
export const img_proxy_addr = `http://${lan_host}:9000`;

// Признак запуска внутри нативного окна Tauri
export const target_tauri =
  typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

// В браузере (npm run dev) запросы идут через прокси Vite, в Tauri build — напрямую по LAN IP
export const dest_api = target_tauri ? api_proxy_addr : '';
export const dest_img = target_tauri ? img_proxy_addr : '';
const rawBase = import.meta.env?.BASE_URL || '/';
export const dest_root = target_tauri || rawBase === './' ? '/' : rawBase;
