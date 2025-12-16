# Инструкция по деплою SupportPilot на VPS

## Подготовка VPS

### 1. Требования к серверу

- **ОС**: Ubuntu 20.04+ или Debian 11+ (рекомендуется)
- **RAM**: минимум 2GB (рекомендуется 4GB+)
- **Диск**: минимум 20GB свободного места
- **Процессор**: 2+ ядра
- **Доступ**: SSH доступ с правами root или sudo

### 2. Подключение к VPS

```bash
ssh root@ВАШ_IP_АДРЕС
# или
ssh ваш_пользователь@ВАШ_IP_АДРЕС
```

## Установка необходимого ПО

### 1. Обновление системы

```bash
sudo apt update
sudo apt upgrade -y
```

### 2. Установка Docker

```bash
# Установка зависимостей
sudo apt install -y apt-transport-https ca-certificates curl gnupg lsb-release

# Добавление официального GPG ключа Docker
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg

# Добавление репозитория Docker
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Установка Docker
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# Проверка установки
docker --version
docker compose version
```

### 3. Установка Nginx (опционально, для reverse proxy)

```bash
sudo apt install -y nginx
sudo systemctl enable nginx
sudo systemctl start nginx
```

### 4. Установка Certbot (для HTTPS)

```bash
sudo apt install -y certbot python3-certbot-nginx
```

## Загрузка проекта на VPS

### Вариант 1: Через Git (рекомендуется)

```bash
# Установка Git (если не установлен)
sudo apt install -y git

# Клонирование репозитория
cd /opt  # или в другую директорию по вашему выбору
git clone https://github.com/ВАШ_РЕПОЗИТОРИЙ/pilot.git
cd pilot
```

### Вариант 2: Через SCP (если нет Git)

На вашем локальном компьютере:

```bash
# Создайте архив проекта (исключая node_modules и .next)
tar --exclude='node_modules' --exclude='.next' --exclude='.git' -czf pilot.tar.gz pilot/

# Загрузите на VPS
scp pilot.tar.gz root@ВАШ_IP:/opt/

# На VPS распакуйте
ssh root@ВАШ_IP
cd /opt
tar -xzf pilot.tar.gz
cd pilot
```

### Вариант 3: Через rsync

```bash
# С вашего локального компьютера
rsync -avz --exclude 'node_modules' --exclude '.next' --exclude '.git' ./ root@ВАШ_IP:/opt/pilot/
```

## Настройка проекта

### 1. Создание файла `.env`

```bash
cd /opt/pilot  # или путь, куда вы загрузили проект
cp .env.example .env
nano .env  # или используйте vi/vim
```

Заполните переменные:

```env
# Database (оставьте как есть для docker-compose)
DATABASE_URL=postgresql://supportpilot:password@postgres:5432/supportpilot

# Redis (оставьте как есть для docker-compose)
REDIS_URL=redis://redis:6379

# OpenAI API ключ (ОБЯЗАТЕЛЬНО)
OPENAI_API_KEY=sk-ваш-ключ-от-openai

# JWT секрет (ОБЯЗАТЕЛЬНО, минимум 32 символа)
JWT_SECRET=сгенерируйте-случайную-строку-минимум-32-символа

# Публичный URL вашего домена (ОБЯЗАТЕЛЬНО)
NEXT_PUBLIC_APP_URL=https://ваш-домен.com

# Режим работы
NODE_ENV=production
```

**Генерация JWT_SECRET:**

```bash
openssl rand -base64 32
```

### 2. Создание директории для файлов

```bash
mkdir -p storage/uploads
chmod 755 storage/uploads
```

## Запуск сервисов

### 1. Сборка и запуск Docker контейнеров

```bash
cd /opt/pilot

# Сборка образов и запуск
docker compose up -d --build

# Проверка статуса
docker compose ps
```

### 2. Выполнение миграций БД

```bash
# Дождитесь, пока PostgreSQL полностью запустится (30-60 секунд)
sleep 60

# Выполнение миграций
docker compose exec app npm run db:migrate
```

### 3. Создание тестовой организации

```bash
docker compose exec app npm run db:seed
```

**⚠️ ВАЖНО:** Сохраните выведенный `orgKey` (ключ виджета) — он показывается только один раз!

### 4. Проверка логов

```bash
# Логи приложения
docker compose logs -f app

# Логи worker
docker compose logs -f worker

# Логи всех сервисов
docker compose logs -f
```

## Настройка Nginx (Reverse Proxy)

### 1. Создание конфигурации Nginx

```bash
sudo nano /etc/nginx/sites-available/supportpilot
```

Вставьте следующую конфигурацию (замените `ваш-домен.com` на ваш домен):

```nginx
upstream app {
    server localhost:3000;
}

# Rate limiting для виджета
limit_req_zone $binary_remote_addr zone=widget_limit:10m rate=30r/m;
limit_req_zone $binary_remote_addr zone=api_limit:10m rate=100r/m;

server {
    listen 80;
    server_name ваш-домен.com www.ваш-домен.com;

    client_max_body_size 10M;

    # Виджет (публичный доступ)
    location /widget.js {
        limit_req zone=widget_limit burst=5 nodelay;
        proxy_pass http://app;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /widget.css {
        limit_req zone=widget_limit burst=5 nodelay;
        proxy_pass http://app;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # API виджета
    location /api/widget/ {
        limit_req zone=widget_limit burst=5 nodelay;
        proxy_pass http://app;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Админка и API админки
    location / {
        limit_req zone=api_limit burst=20 nodelay;
        proxy_pass http://app;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### 2. Активация конфигурации

```bash
# Создание симлинка
sudo ln -s /etc/nginx/sites-available/supportpilot /etc/nginx/sites-enabled/

# Удаление дефолтной конфигурации (опционально)
sudo rm /etc/nginx/sites-enabled/default

# Проверка конфигурации
sudo nginx -t

# Перезагрузка Nginx
sudo systemctl reload nginx
```

### 3. Настройка HTTPS (Let's Encrypt)

```bash
# Получение SSL сертификата
sudo certbot --nginx -d ваш-домен.com -d www.ваш-домен.com

# Автоматическое обновление сертификата
sudo certbot renew --dry-run
```

Certbot автоматически обновит конфигурацию Nginx для использования HTTPS.

## Настройка файрвола

```bash
# Установка UFW (если не установлен)
sudo apt install -y ufw

# Разрешение SSH
sudo ufw allow 22/tcp

# Разрешение HTTP и HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Включение файрвола
sudo ufw enable

# Проверка статуса
sudo ufw status
```

## Автозапуск при перезагрузке

Docker Compose уже настроен на автозапуск через `restart: unless-stopped` в `docker-compose.yml`.

Для дополнительной надёжности можно создать systemd service:

```bash
sudo nano /etc/systemd/system/supportpilot.service
```

```ini
[Unit]
Description=SupportPilot Application
Requires=docker.service
After=docker.service

[Service]
Type=oneshot
RemainAfterExit=yes
WorkingDirectory=/opt/pilot
ExecStart=/usr/bin/docker compose up -d
ExecStop=/usr/bin/docker compose down
TimeoutStartSec=0

[Install]
WantedBy=multi-user.target
```

Активация:

```bash
sudo systemctl enable supportpilot
sudo systemctl start supportpilot
```

## Полезные команды

### Управление контейнерами

```bash
# Остановка всех сервисов
docker compose down

# Запуск сервисов
docker compose up -d

# Перезапуск конкретного сервиса
docker compose restart app
docker compose restart worker

# Просмотр логов
docker compose logs -f app
docker compose logs -f worker
docker compose logs -f postgres
docker compose logs -f redis

# Вход в контейнер
docker compose exec app sh
```

### Обновление проекта

```bash
cd /opt/pilot

# Если используете Git
git pull origin main

# Пересборка и перезапуск
docker compose down
docker compose up -d --build

# Выполнение новых миграций (если есть)
docker compose exec app npm run db:migrate
```

### Резервное копирование БД

```bash
# Создание бэкапа
docker compose exec postgres pg_dump -U supportpilot supportpilot > backup_$(date +%Y%m%d_%H%M%S).sql

# Восстановление из бэкапа
docker compose exec -T postgres psql -U supportpilot supportpilot < backup_20240101_120000.sql
```

### Мониторинг ресурсов

```bash
# Использование ресурсов контейнерами
docker stats

# Использование диска
df -h

# Использование памяти
free -h
```

## Проверка работоспособности

1. **Проверка доступности:**
   ```bash
   curl http://localhost:3000
   # или
   curl https://ваш-домен.com
   ```

2. **Проверка виджета:**
   ```bash
   curl https://ваш-домен.com/widget.js
   ```

3. **Проверка админки:**
   Откройте в браузере: `https://ваш-домен.com/admin/login`

4. **Проверка API:**
   ```bash
   curl -X POST https://ваш-домен.com/api/widget/message \
     -H "Content-Type: application/json" \
     -d '{"orgKey":"test","visitorId":"test","message":"test"}'
   ```

## Устранение проблем

### Контейнеры не запускаются

```bash
# Проверка логов
docker compose logs

# Проверка статуса
docker compose ps

# Проверка использования портов
sudo netstat -tulpn | grep :3000
sudo netstat -tulpn | grep :5432
```

### Ошибки БД

```bash
# Проверка подключения к БД
docker compose exec postgres psql -U supportpilot -d supportpilot -c "SELECT 1;"

# Перезапуск PostgreSQL
docker compose restart postgres
```

### Проблемы с Nginx

```bash
# Проверка конфигурации
sudo nginx -t

# Просмотр логов ошибок
sudo tail -f /var/log/nginx/error.log

# Перезапуск Nginx
sudo systemctl restart nginx
```

### Недостаточно памяти

```bash
# Проверка использования памяти
free -h
docker stats

# Если нужно, добавьте swap:
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

## Безопасность

1. **Смените пароль админа** после первого входа
2. **Используйте сильный JWT_SECRET** (минимум 32 символа)
3. **Настройте HTTPS** через Let's Encrypt
4. **Ограничьте доступ к админке** по IP (через Nginx):
   ```nginx
   location /admin {
       allow 192.168.1.100;  # ваш IP
       deny all;
       proxy_pass http://app;
   }
   ```
5. **Регулярно обновляйте систему:**
   ```bash
   sudo apt update && sudo apt upgrade -y
   ```
6. **Настройте автоматические бэкапы БД** (через cron)

## Готово!

Ваш сервис SupportPilot теперь работает на VPS. 

- Главная страница: `https://ваш-домен.com`
- Админка: `https://ваш-домен.com/admin/login`
- Виджет: `https://ваш-домен.com/widget.js`

