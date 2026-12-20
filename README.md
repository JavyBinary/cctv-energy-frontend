# Веб-сервис расчета энергопотребления системы видеонаблюдения

Проект разрабатывается в рамках курса «Разработка Интернет Приложений» (МГТУ им. Н.Э. Баумана).  
Студент группы ИУ5-51Б Чоботов Лука Константинович.

## Предметная область
Система предназначена для расчета параметров электропитания и эксплуатационных затрат комплексов охранного телевидения:
- **Услуги**: Модели камер видеонаблюдения (тип исполнения, мощность, размещение).
- **Заявка**: Расчет суммарного суточного энергопотребления (кВт·ч) и месячной стоимости электроэнергии.

## Ветки репозитория

- **`frontend-react`** — ЛР5: базовый React SPA (гостевой режим, локальные моки, каталог и лента камер).
- **`frontend-redux`** — ЛР6: Redux Toolkit, Axios, OpenAPI-клиент, интеграция с FastAPI и MinIO.
- **`frontend-pwa`** — ЛР7: адаптивная вёрстка, PWA, HTTPS через `mkcert`, деплой на GitHub Pages.
- **`indexes`** — дополнительное задание: пагинация каталога и лента камер в Redis (порции по 100).
- **`tauri`** — итоговое нативное приложение Tauri 2 с поиском камер по изображению (SigLIP) и единым HTTPS-прокси Vite.
- **`gh-pages`** — собранная демонстрационная версия для GitHub Pages (режим моков).
- **`main`** — описание проекта и навигация по веткам.

### Ссылки на ветки с лабораторными и Tauri

- [frontend-react](https://github.com/JavyBinary/cctv-energy-frontend/tree/frontend-react) — ЛР5
- [frontend-redux](https://github.com/JavyBinary/cctv-energy-frontend/tree/frontend-redux) — ЛР6
- [frontend-pwa](https://github.com/JavyBinary/cctv-energy-frontend/tree/frontend-pwa) — ЛР7
- [indexes](https://github.com/JavyBinary/cctv-energy-frontend/tree/indexes) — дополнительное задание
- [tauri](https://github.com/JavyBinary/cctv-energy-frontend/tree/tauri) — приложение Tauri 2 (основная ветка для проверки Tauri-части)
- [gh-pages](https://github.com/JavyBinary/cctv-energy-frontend/tree/gh-pages) — демо на GitHub Pages
- [cctv-energy-backend](https://github.com/JavyBinary/cctv-energy-backend) — репозиторий бэкенда
