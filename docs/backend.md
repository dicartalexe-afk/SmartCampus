# SmartCampus Backend (MVP)

## Что добавлено

- Сервер `Express` в `server/index.js`
- База `SQLite` в `server/data/smartcampus.db`
- Инициализация схемы и seed-данных из текущей демо-наполненности
- REST API для:
  - чатов и сообщений,
  - оповещений,
  - заявок,
  - расписания,
  - базы знаний.

## Запуск

Из корня проекта:

- `npm run server` - запуск backend на `http://localhost:4000`
- `npm run dev` - запуск frontend
- `npm run dev:all` - backend + frontend одновременно

## Переменные окружения

- `PORT` - порт backend (по умолчанию `4000`)

## Проверка

- Проверить health: `GET http://localhost:4000/api/health`
- После перезапуска backend данные чатов/сообщений/оповещений/заявок сохраняются в SQLite.
