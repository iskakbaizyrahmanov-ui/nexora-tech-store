# NEXORA — Tech Store

Учебный интернет-магазин электроники на **React + TypeScript + Vite + Three.js**. В карточке NEXORA X1 встроен интерактивный 3D-просмотр наушников.

## Запуск проекта

1. Установи Node.js LTS, если он ещё не установлен.
2. Распакуй ZIP и открой папку `nexora-tech-store` в VS Code.
3. Открой терминал VS Code в корне проекта.
4. Установи зависимости:

   ```bash
   npm install
   ```

   В Windows PowerShell, если команда `npm` блокируется политикой выполнения, используй `npm.cmd install`.

5. Запусти локальный сервер:

   ```bash
   npm run dev
   ```

   Или в Windows PowerShell:

   ```powershell
   npm.cmd run dev
   ```

6. Открой адрес, который Vite покажет в терминале (обычно `http://localhost:5173/`).

## Проверка production-сборки

```bash
npm run build
```

В Windows PowerShell:

```powershell
npm.cmd run build
```

Готовая сборка появится в папке `dist`.

## Что реализовано

- Одностраничная витрина магазина NEXORA.
- Каталог с поиском и фильтрами.
- Интерактивная корзина и демонстрационная форма оформления заказа (без реальной оплаты и отправки данных на сервер).
- 3D-сцена Three.js: `Scene`, `PerspectiveCamera`, `WebGLRenderer`, Ambient/Hemisphere/Directional lights.
- Загрузка локальных файлов `public/models/headphones.mtl` и `public/models/headphones.obj` через `MTLLoader` и `OBJLoader`.
- Вращение, приближение и сброс камеры через `OrbitControls`.
- Адаптивная вёрстка для мобильных и настольных экранов.

## Файлы 3D-модели

- `public/models/headphones.obj` — геометрия модели.
- `public/models/headphones.mtl` — материалы для OBJ.

Модель подготовлена как локальный учебный OBJ/MTL-ассет, поэтому она загружается из папки проекта и не зависит от внешнего 3D-сервиса или CDN.

## Важно

Название NEXORA, товары, характеристики, цены и отзывы на сайте вымышлены и используются для демонстрации интерфейса. Корзина и оформление заказа работают локально в браузере и не подключены к платёжной системе или серверу магазина.
