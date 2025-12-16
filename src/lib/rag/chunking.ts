// src/lib/rag/chunking.ts

export interface Chunk {
  content: string;
  index: number;
  metadata?: Record<string, any>;
}

export function chunkText(
  text: string,
  chunkSize: number = 1000,
  overlap: number = 150
): Chunk[] {
  const chunks: Chunk[] = [];
  let start = 0;

  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length);
    let chunkText = text.slice(start, end);

    // Пытаемся разбить по предложениям
    if (end < text.length) {
      const lastPeriod = chunkText.lastIndexOf('.');
      const lastNewline = chunkText.lastIndexOf('\n');
      const breakPoint = Math.max(lastPeriod, lastNewline);
      
      if (breakPoint > chunkSize * 0.5) {
        chunkText = chunkText.slice(0, breakPoint + 1);
        start += breakPoint + 1;
      } else {
        start = end - overlap;
      }
    } else {
      start = end;
    }

    if (chunkText.trim().length > 0) {
      chunks.push({
        content: chunkText.trim(),
        index: chunks.length,
      });
    }
  }

  return chunks;
}

