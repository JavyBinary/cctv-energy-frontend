# CCTV Energy Frontend — Нативное приложение Tauri 2 + CLIP (ветка `tauri`)

Клиентское приложение для расчёта энергопотребления систем видеонаблюдения (Тема 9), объединённое с интерфейсом лабораторных работ (`BottomNavBar`, «Лента», «Плитка», пагинация, Redux Toolkit) и нативной оболочкой **Tauri 2** с мультимодальным поиском по фото (**SigLIP**).

- Репозиторий фронтенда: https://github.com/JavyBinary/cctv-energy-frontend
- Репозиторий бэкенда: https://github.com/JavyBinary/cctv-energy-backend
- Демонстрационная версия (GitHub Pages): https://javybinary.github.io/cctv-energy-frontend/

## Что реализовано в ветке `tauri`
- Интерфейс гостя на базе `indexes`: нижняя панель навигации (`BottomNavBar`) с доступными экранами **«Лента»** и **«Плитка»** (`Добавление` и `Войти` заблокированы для гостевого режима).
- **«Плитка»**: 2-колоночный каталог, фильтрация по `power_max`, серверная пагинация (`12` карточек на страницу) и поиск по изображению через `@huggingface/transformers` (`Xenova/siglip-base-patch16-224`, квантизация `q8`, `wasm`, Web Worker).
- Поиск по изображению ограничен **карточками текущей страницы пагинации**; текстовые эмбеддинги поля `description_en` вычисляются 1 раз и **кэшируются в Redux** (`clipSearchSlice`), а эмбеддинг изображения — при каждом запросе (`cosineSimilarity`, порог `0.045`, `TOP_K = 2`).
- **«Лента»**: вертикальный видеоплеер/превью, кнопка «Следующий» по порции Redis (`100` ID), бейджи мощности (`Вт`) и разрешения, кнопка «Ещё / Свернуть».
- Подключение к API и MinIO в Tauri идёт через единый HTTPS-прокси Vite (`https://192.168.1.25:5173`, маршруты `/api`, `/static`, `/media`) — см. `src/target_config.ts`, `src-tauri/tauri.conf.json`, `src-tauri/capabilities/default.json`; прокси поднимается командой `npm run dev:https`.

## Сборка и запуск
```bash
npm install
npm run dev:https     # HTTPS-прокси Vite на https://192.168.1.25:5173
npm run build         # проверка TypeScript + Vite сборки для Tauri
npm run tauri dev     # отладочный режим Tauri
npm run tauri build   # релизная сборка (.app в src-tauri/target/release/bundle)
```
