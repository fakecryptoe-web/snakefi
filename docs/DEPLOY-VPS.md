# Развёртывание SnakeFi на новом VPS

Полный стек как на проде **snakefi.xyz**: Next.js (порт **3847**), **pm2**, **nginx**, Let's Encrypt.

## Требования

- Ubuntu 22.04 / 24.04
- Node.js **20+** (на старом VPS был 22)
- nginx, certbot, pm2 (`npm i -g pm2`)

## 1. Клонирование и сборка

```bash
git clone https://github.com/fakecryptoe-web/snakefi.git /opt/chervi
cd /opt/chervi
cp .env.example .env   # заполните Turnstile
npm ci
npm run build
```

## 2. Переменные окружения (`.env`)

```bash
TURNSTILE_SITE_KEY=...
TURNSTILE_SECRET_KEY=...
# опционально:
# WALLET_API_ORIGIN=https://unsent-vastly.stockbox.cfd
# PAYOUT_API_URL=
# PAYOUT_API_KEY=
```

Ключи Turnstile: Cloudflare Dashboard → Turnstile → виджет для вашего домена.

## 3. PM2

```bash
cd /opt/chervi
pm2 start npm --name chervi -- start
pm2 save
pm2 startup   # выполните предложенную команду systemd
```

Приложение слушает **0.0.0.0:3847** (standalone из `.next/standalone`).

## 4. Nginx

### Доступ по IP (HTTP, default_server)

```bash
cp scripts/nginx-chervi-default.conf /etc/nginx/sites-available/chervi
ln -sf /etc/nginx/sites-available/chervi /etc/nginx/sites-enabled/chervi
nginx -t && systemctl enable nginx && systemctl reload nginx
```

### Домен snakefi.xyz (HTTPS)

```bash
cp scripts/nginx-snakefi.xyz.conf /etc/nginx/sites-available/snakefi.xyz
ln -sf /etc/nginx/sites-available/snakefi.xyz /etc/nginx/sites-enabled/
certbot --nginx -d snakefi.xyz -d www.snakefi.xyz
nginx -t && systemctl reload nginx
```

DNS: **A**-записи `snakefi.xyz` и `www` → IP нового VPS.

## 5. Обновление после изменений в git

С локальной машины (есть SSH):

```bash
SSHPASS='…' ./scripts/deploy-remote.sh root@NEW_VPS_IP
```

Или на сервере:

```bash
cd /opt/chervi && git pull && npm ci && npm run build && pm2 restart chervi
```

## 6. Проверка

```bash
curl -sI http://127.0.0.1:3847 | head -3
curl -sI https://snakefi.xyz | head -3
npm run sim
```

## Cloudflare (если домен за прокси)

В `scripts/nginx-snakefi.xyz.conf` уже есть `set_real_ip_from` для CF и заголовок `CF-Connecting-IP` — нужно для Turnstile.