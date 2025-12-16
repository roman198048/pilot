// src/worker/index.ts
import { Worker } from 'bullmq';
import { getDb } from '../lib/db/client';
import { chunkText } from '../lib/rag/chunking';
import { getEmbeddings } from '../lib/rag/embeddings';
import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';
import { load } from 'cheerio';
import { readFile } from 'fs/promises';

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

const worker = new Worker(
  'ingestion',
  async (job) => {
    const { sourceId, orgId, type, title, url, text, storagePath } = job.data;
    const db = getDb();

    try {
      // Обновляем статус на "processing"
      await db.query(
        'UPDATE kb_sources SET status = $1, updated_at = NOW() WHERE id = $2',
        ['processing', sourceId]
      );

      let content = '';

      // Извлекаем текст в зависимости от типа
      if (type === 'file' && storagePath) {
        const buffer = await readFile(storagePath);
        const ext = storagePath.split('.').pop()?.toLowerCase();

        if (ext === 'pdf') {
          const pdfData = await pdfParse(buffer);
          content = pdfData.text;
        } else if (ext === 'docx') {
          const result = await mammoth.extractRawText({ buffer });
          content = result.value;
        } else if (ext === 'txt') {
          content = buffer.toString('utf-8');
        } else {
          throw new Error('Неподдерживаемый формат файла');
        }
      } else if (type === 'url' && url) {
        const response = await fetch(url);
        const html = await response.text();
        const $ = load(html);
        
        // Удаляем скрипты и стили
        $('script, style').remove();
        content = $('body').text().replace(/\s+/g, ' ').trim();
      } else if (type === 'text' && text) {
        content = text;
      } else {
        throw new Error('Недостаточно данных для обработки');
      }

      if (!content || content.trim().length === 0) {
        throw new Error('Не удалось извлечь текст');
      }

      // Нормализация текста
      content = content
        .replace(/\s+/g, ' ')
        .replace(/\n{3,}/g, '\n\n')
        .trim();

      // Чанкинг
      const chunks = chunkText(content, 1000, 150);

      if (chunks.length === 0) {
        throw new Error('Не удалось создать фрагменты');
      }

      // Удаляем старые чанки
      await db.query('DELETE FROM kb_chunks WHERE source_id = $1', [sourceId]);

      // Получаем embeddings для всех чанков
      const chunkTexts = chunks.map(c => c.content);
      const embeddings = await getEmbeddings(chunkTexts);

      // Вставляем чанки с embeddings
      for (let i = 0; i < chunks.length; i++) {
        const embedding = embeddings[i];
        await db.query(
          `INSERT INTO kb_chunks (org_id, source_id, chunk_index, content, embedding)
           VALUES ($1, $2, $3, $4, $5::vector)`,
          [
            orgId,
            sourceId,
            chunks[i].index,
            chunks[i].content,
            `[${embedding.join(',')}]`,
          ]
        );
      }

      // Обновляем статус на "ready"
      await db.query(
        'UPDATE kb_sources SET status = $1, updated_at = NOW() WHERE id = $2',
        ['ready', sourceId]
      );

      console.log(`✓ Источник ${sourceId} обработан: ${chunks.length} фрагментов`);
    } catch (error: any) {
      console.error(`✗ Ошибка обработки источника ${sourceId}:`, error);
      await db.query(
        'UPDATE kb_sources SET status = $1, error = $2, updated_at = NOW() WHERE id = $3',
        ['failed', error.message, sourceId]
      );
      throw error;
    }
  },
  {
    connection: redisUrl,
    concurrency: 2,
  }
);

console.log('Worker запущен. Ожидаю задачи...');

worker.on('completed', (job) => {
  console.log(`Задача ${job.id} завершена`);
});

worker.on('failed', (job, err) => {
  console.error(`Задача ${job.id} провалилась:`, err);
});

process.on('SIGTERM', async () => {
  await worker.close();
  process.exit(0);
});

