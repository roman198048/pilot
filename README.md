# SupportPilot

AI-оператор поддержки с виджетом чата для сайта и админкой для управления базой знаний.

## Требования

- Docker и Docker Compose
- OpenAI API ключ
- VPS с минимум 2GB RAM (рекомендуется 4GB+)

## Деплой на VPS

📖 **Подробная инструкция по деплою:** см. [DEPLOY.md](./DEPLOY.md)

🚀 **Быстрый старт:** см. [DEPLOY_QUICK.md](./DEPLOY_QUICK.md)

## Быстрый старт (локально)

### 1. Клонируйте репозиторий и перейдите в директорию

```bash
cd pilot
```

### 2. Создайте файл `.env`

```bash
cp .env.example .env
```

Отредактируйте `.env` и укажите:
- `OPENAI_API_KEY` — ваш ключ OpenAI API
- `JWT_SECRET` — случайная строка для JWT (минимум 32 символа)
- `NEXT_PUBLIC_APP_URL` — URL вашего домена (например, `https://supportpilot.example.com`)

### 3. Запустите сервисы

```bash
docker-compose up -d
```

Это запустит:
- PostgreSQL 16 с pgvector
- Redis
- Next.js приложение (админка + API)
- Worker для обработки документов

### 4. Выполните миграции БД

```bash
docker-compose exec app npm run db:migrate
```

### 5. Создайте тестовую организацию и пользователя

```bash
docker-compose exec app npm run db:seed
```

**Важно:** Сохраните выведенный `orgKey` (ключ виджета) — он показывается только один раз!

### 6. Откройте админку

Перейдите по адресу: `http://localhost:3000/admin/login`

**Учётные данные по умолчанию:**
- Email: `admin@example.com`
- Пароль: `admin123`

⚠️ **Смените пароль после первого входа!**

## Использование

### Добавление базы знаний

1. Войдите в админку
2. Перейдите в раздел "База знаний"
3. Добавьте источник:
   - **Файл** (PDF, DOCX, TXT)
   - **URL** (страница будет обработана автоматически)
   - **Текст** (вставьте текст вручную)
4. Дождитесь обработки (статус изменится на "Готово")

### Вставка виджета на сайт

Добавьте на ваш сайт два тега `<script>`:

```html
<script>
  window.SupportPilot = {
    orgKey: "pk_live_ВАШ_КЛЮЧ",
    baseUrl: "https://ВАШ_ДОМЕН"
  };
</script>
<script src="https://ВАШ_ДОМЕН/widget.js" defer></script>
```

Виджет появится в правом нижнем углу страницы.

### Настройка

В разделе "Настройки" можно настроить:
- Тон общения (строго/нейтрально/дружелюбно)
- Ограничения (не обещать сроки, компенсации, гарантии)
- Часы работы и сообщение оффлайн

### Диалоги

В разделе "Диалоги" вы увидите все обращения:
- **Открытые** — активные диалоги
- **Нужен оператор** — диалоги, где ИИ не уверен
- **Закрытые** — завершённые диалоги

## Структура проекта

```
pilot/
├── src/
│   ├── app/              # Next.js App Router
│   │   ├── admin/        # Админка
│   │   ├── api/          # API endpoints
│   │   └── widget.js/    # Публичный виджет
│   ├── lib/              # Утилиты
│   │   ├── db/           # Работа с БД
│   │   ├── rag/          # RAG система
│   │   ├── auth.ts       # Авторизация
│   │   └── api-keys.ts   # API ключи
│   ├── worker/           # BullMQ worker
│   └── i18n/             # Локализация (ru.ts)
├── infra/                # Инфраструктура
│   ├── nginx/            # Nginx конфиг
│   └── postgres/         # Инициализация БД
├── docker-compose.yml    # Docker Compose
├── Dockerfile            # Docker образ
└── README.md
```

## Переменные окружения

| Переменная | Описание | Обязательно |
|-----------|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string | Да |
| `REDIS_URL` | Redis connection string | Да |
| `OPENAI_API_KEY` | OpenAI API ключ | Да |
| `JWT_SECRET` | Секрет для JWT токенов | Да |
| `NEXT_PUBLIC_APP_URL` | Публичный URL приложения | Да |
| `NODE_ENV` | `production` или `development` | Нет |

## Команды

```bash
# Запуск всех сервисов
docker-compose up -d

# Остановка
docker-compose down

# Просмотр логов
docker-compose logs -f app
docker-compose logs -f worker

# Выполнение миграций
docker-compose exec app npm run db:migrate

# Создание тестовых данных
docker-compose exec app npm run db:seed

# Пересборка после изменений
docker-compose up -d --build
```

## Nginx (для продакшена)

Если используете Nginx как reverse proxy, используйте конфиг из `infra/nginx/nginx.conf`.

Пример настройки:
1. Скопируйте `infra/nginx/nginx.conf` в `/etc/nginx/sites-available/supportpilot`
2. Отредактируйте `server_name` на ваш домен
3. Создайте симлинк: `ln -s /etc/nginx/sites-available/supportpilot /etc/nginx/sites-enabled/`
4. Проверьте конфиг: `nginx -t`
5. Перезагрузите: `systemctl reload nginx`

## Безопасность

⚠️ **Важно для продакшена:**

1. Смените пароль админа после первого входа
2. Используйте сильный `JWT_SECRET` (минимум 32 символа)
3. Настройте HTTPS (Let's Encrypt)
4. Ограничьте доступ к админке по IP (через Nginx)
5. Регулярно обновляйте зависимости

## Устранение неполадок

### Виджет не загружается

- Проверьте, что `orgKey` указан правильно
- Проверьте консоль браузера на ошибки
- Убедитесь, что `baseUrl` указывает на правильный домен

### Документы не обрабатываются

- Проверьте логи worker: `docker-compose logs -f worker`
- Убедитесь, что `OPENAI_API_KEY` установлен
- Проверьте формат файла (поддерживаются PDF, DOCX, TXT)

### Ошибки БД

- Проверьте, что PostgreSQL запущен: `docker-compose ps`
- Проверьте логи: `docker-compose logs postgres`
- Убедитесь, что миграции выполнены: `docker-compose exec app npm run db:migrate`

## Лицензия

MIT

## Поддержка

Если возникли вопросы или проблемы, создайте issue в репозитории.

