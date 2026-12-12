# StayMotivation · v0.2.0-alpha

Веб-приложение на React, TypeScript и Vite для недельных целей, привычек и долгосрочных планов. За записи в журнале открываются навыки, облики Лёвика и постройки на семи островах. История учитывается и после перерывов.

![Воздушный порт в режиме «Расцвет»](docs/Harbour.png)

[Руководство по приложению](docs/guide.md) · [API той же версии](https://github.com/Vo1ka/TrackerBackend/tree/v0.2.0-alpha)

## Локальный запуск

Проверено с Node.js 22.14 и npm 10. Установите зависимости в папке клиента.

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort --configLoader runner
```

Откройте [StayMotivation](http://127.0.0.1:5173/). Деморежим хранит данные в браузере. Для регистрации и личного кабинета запустите [сервер](https://github.com/Vo1ka/TrackerBackend/tree/v0.2.0-alpha) с отдельной базой PostgreSQL. В локальном файле `.env.local` можно задать `VITE_API_URL=http://127.0.0.1:3000/api`. Переменные Vite доступны клиенту, поэтому секреты в них хранить нельзя.

## Сборка и проверки

```sh
npm run build -- --configLoader runner
node --experimental-strip-types --test test/weekly.test.mjs test/goals.test.mjs test/rhythm.test.mjs test/palette.test.mjs test/progression.test.mjs test/challenges.test.mjs test/showcase.test.mjs test/analytics.test.mjs test/journeys.test.mjs test/habits.test.mjs test/companion.test.mjs test/seasons.test.mjs test/spheres.test.mjs test/tree.test.mjs test/evolution.test.mjs test/world.test.mjs
```

Для проверки готовой сборки с локальным API выполните `node test/weekly.ui.mjs`. Сценарий использует jsdom и создаёт тестовые аккаунты. Подключайте API к тестовой базе. Объёмные модели требуют WebGL 2, а основные данные доступны и без него.

## Границы альфа-версии

Приложение предназначено для локального тестирования. Автоматического восстановления пароля пока нет. Подсказки формируются локально, подключение внешней модели не требуется. Старый кабинет доступен отдельно.

В `tools/windows` сохранены сценарии для уже настроенного локального окружения. Для их использования скопируйте оба файла в общий каталог с папками `StayMotivation-main`, `TrackerBackend-main` и существующим локальным кластером `.stay-local/data` на порту 55439. Для новой установки используйте команды выше.
