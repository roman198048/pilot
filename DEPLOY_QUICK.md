# Быстрый деплой SupportPilot на VPS

## Минимальная инструкция (5 минут)

### 1. Подключитесь к VPS

```bash
ssh root@ВАШ_IP
```

### 2. Установите Docker

```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh
```

### 3. Загрузите проект

```bash
cd /opt
git clone https://github.com/ВАШ_РЕПО/supportpilot.git
cd supportpilot
```

Или через SCP с вашего компьютера:
```bash
# На вашем компьютере
scp -r . root@ВАШ_IP:/opt/supportpilot/
```

### 4. Настройте .env

```bash
cp .env.example .env
nano .env
```

Заполните:
- `OPENAI_API_KEY=sk-...`
- `JWT_SECRET=$(openssl rand -base64 32)`
- `NEXT_PUBLIC_APP_URL=https://ваш-домен.com`

### 5. Запустите

```bash
docker compose up -d --build
sleep 60  # Ждём запуск БД
docker compose exec app npm run db:migrate
docker compose exec app npm run db:seed
```

### 6. Настройте Nginx (если нужен)

```bash
sudo apt install -y nginx
sudo cp infra/nginx/nginx.conf /etc/nginx/sites-available/supportpilot
sudo nano /etc/nginx/sites-available/supportpilot  # Замените server_name
sudo ln -s /etc/nginx/sites-available/supportpilot /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 7. HTTPS (опционально)

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d ваш-домен.com
```

**Готово!** Откройте `https://ваш-домен.com`

---

📖 **Подробная инструкция:** см. `DEPLOY.md`

