// src/lib/db/types.ts

export interface Org {
  id: string;
  name: string;
  created_at: Date;
}

export interface User {
  id: string;
  org_id: string;
  email: string;
  password_hash: string;
  role: 'admin' | 'agent';
  created_at: Date;
}

export interface ApiKey {
  id: string;
  org_id: string;
  key_hash: string;
  created_at: Date;
  revoked_at: Date | null;
}

export interface KBSource {
  id: string;
  org_id: string;
  type: 'file' | 'url' | 'text';
  title: string;
  original_url: string | null;
  storage_path: string | null;
  status: 'queued' | 'processing' | 'ready' | 'failed';
  error: string | null;
  metadata: any;
  created_at: Date;
  updated_at: Date;
}

export interface KBChunk {
  id: string;
  org_id: string;
  source_id: string;
  chunk_index: number;
  content: string;
  metadata: any;
  embedding: number[] | null;
  created_at: Date;
}

export interface Conversation {
  id: string;
  org_id: string;
  visitor_id: string;
  status: 'open' | 'handoff' | 'closed';
  handoff_summary: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface Message {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant' | 'operator';
  content: string;
  meta: any;
  created_at: Date;
}

export interface KBGap {
  id: string;
  org_id: string;
  question: string;
  conversation_id: string | null;
  created_at: Date;
}

