// src/lib/rag/retrieval.ts
import { getDb } from '../db/client';
import { getEmbedding } from './embeddings';

export interface RetrievedChunk {
  id: string;
  content: string;
  sourceId: string;
  metadata?: any;
  similarity: number;
}

export async function retrieveChunks(
  orgId: string,
  query: string,
  topK: number = 8
): Promise<RetrievedChunk[]> {
  const db = getDb();
  
  // Получаем embedding запроса
  const queryEmbedding = await getEmbedding(query);

  // Векторный поиск
  const result = await db.query(
    `SELECT 
      id, content, source_id, metadata,
      1 - (embedding <=> $1::vector) as similarity
     FROM kb_chunks
     WHERE org_id = $2 AND embedding IS NOT NULL
     ORDER BY embedding <=> $1::vector
     LIMIT $3`,
    [`[${queryEmbedding.join(',')}]`, orgId, topK]
  );

  return result.rows.map((row) => ({
    id: row.id,
    content: row.content,
    sourceId: row.source_id,
    metadata: row.metadata,
    similarity: parseFloat(row.similarity),
  }));
}

