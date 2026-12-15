# SnakeFi

**https://snakefi.xyz** — official **pixel** Solana worm arcade (also on server IP during setup).

Арена в духе Worms: вы червь с базукой, на той же земле ползают боты. За каждого закопанного бота на баланс падает 0,0200 SOL, светящиеся точки на карте дают меньше. Баланс не сгорает после смерти. В любой момент откройте кассу и заберите сумму.

Пока компания не выдала API призов, касса работает в демо-режиме: вывод записывается в этом браузере и никуда в сеть не уходит. Когда API появится, тот же экран начнёт отправлять приз на адрес Solana.

## Как играть

- **A / D** или стрелки — ползти
- **Пробел** или **W** — прыжок
- **Мышь** — прицел
- **Зажать и отпустить** — сила базуки. Короткое нажатие стреляет слабо
- **F** — быстрый выстрел
- **Esc** — касса
- На телефоне: кнопки внизу, круг «Огонь» задаёт направление

Ветер сносит снаряд. Глубокая воронка открывает лаву. Чужие черви тоже стреляют и могут подобрать точку раньше вас.

## Защита от ботов (Cloudflare Turnstile)

Перед входом в арену показывается виджет Turnstile. После успешной проверки в cookie на 12 часов ставится подписанный токен.

1. В [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Turnstile** → **Add site** (домен `snakefi.xyz`).
2. На VPS в `/opt/chervi/.env` (или в `.env` в корне проекта перед `npm start`):

```bash
TURNSTILE_SITE_KEY=ваш_публичный_ключ
TURNSTILE_SECRET_KEY=ваш_секретный_ключ
```

Перезапуск: `pm2 restart chervi`. Ключи читаются при старте Node — пересборка не нужна.

Для локальной отладки можно взять [тестовые ключи Cloudflare](https://developers.cloudflare.com/turnstile/troubleshooting/testing/) (`1x00000000000000000000AA` / `1x0000000000000000000000000000000AA` — всегда проходит).

## Развёртывание на VPS

Пошагово (nginx, pm2, certbot, перенос на новый сервер): **[docs/DEPLOY-VPS.md](docs/DEPLOY-VPS.md)**.

Репозиторий для продакшена: **https://github.com/fakecryptoe-web/snakefi**

## Запуск

```bash
npm install
npm run dev
```

Сервер слушает порт **3847** (на VPS nginx проксирует **https://snakefi.xyz**).

## Разработка (agent skills)

```bash
npx skills add gamedev-skills/awesome-gamedev-agent-skills -a cursor
```

Структура кода и сцены — `docs/ARCHITECTURE.md`, `docs/GDD.md`.

Обновление на сервере после локальной сборки:

```bash
SSHPASS='…' sshpass -e ./scripts/deploy-remote.sh root@YOUR_HOST
```

Пароль root в git не кладём.

Проверка симуляции и правил кассы:

```bash
npm run sim
```

## Касса

`GET /api/payout` говорит, какой режим сейчас: `preview` или `live`.

`POST /api/payout` принимает:

```json
{
  "playerId": "игрок из браузера",
  "address": "адрес Solana",
  "amountSol": 0.02,
  "idempotencyKey": "уникальный ключ попытки"
}
```

Бой считается в браузере, поэтому до подключения API цифра в яме — это запись на устройстве, а не долг компании. Когда эндпоинт выдадут, задайте переменные окружения (не в репозиторий):

- `PAYOUT_API_URL` — их HTTPS-эндпоинт
- `PAYOUT_API_KEY` — секрет, он остаётся на сервере

Сервер отправит JSON:

```json
{
  "playerId": "...",
  "walletAddress": "...",
  "amountSol": 0.02,
  "idempotencyKey": "...",
  "source": "chervi"
}
```

с заголовком `Authorization: Bearer <PAYOUT_API_KEY>`. Ответ `2xx` считается успехом. Если в теле есть `receiptId` или `id`, он попадёт в историю выводов.

Лимиты на стороне сервера: не больше 2 SOL за вызов и не больше 25 SOL в час на процесс. Их API всё равно должно само решать, платить ли — клиент может прислать любую сумму в этих рамках.
