'use client';

import { useState } from 'react';
import { t } from '@/i18n/t';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

interface Message {
  id: string;
  role: string;
  content: string;
  meta?: any;
  created_at: string;
}

interface Conversation {
  id: string;
  status: string;
  handoff_summary?: string;
}

export default function ConversationClient({
  conversation,
  initialMessages,
  orgId,
}: {
  conversation: Conversation;
  initialMessages: Message[];
  orgId: string;
}) {
  const [messages, setMessages] = useState(initialMessages);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSend() {
    if (!newMessage.trim()) return;
    setLoading(true);

    try {
      const res = await fetch(`/api/admin/conversations/${conversation.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newMessage, role: 'operator' }),
      });

      if (res.ok) {
        const msg = await res.json();
        setMessages([...messages, msg]);
        setNewMessage('');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {conversation.handoff_summary && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h3 className="font-semibold mb-2">{t('conversation.summaryTitle')}</h3>
          <p className="text-sm text-gray-700">{conversation.handoff_summary}</p>
        </div>
      )}

      <div className="bg-white rounded-lg shadow p-6">
        <div className="space-y-4 mb-6" style={{ maxHeight: '500px', overflowY: 'auto' }}>
          {messages.length === 0 ? (
            <p className="text-gray-500 text-center py-8">{t('pages.conversation.emptyTitle')}</p>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`max-w-md rounded-lg p-3 ${
                    msg.role === 'user'
                      ? 'bg-gray-100 text-gray-900'
                      : msg.role === 'operator'
                      ? 'bg-blue-100 text-blue-900'
                      : 'bg-green-100 text-green-900'
                  }`}
                >
                  <div className="text-sm font-medium mb-1">
                    {msg.role === 'user'
                      ? t('conversation.client')
                      : msg.role === 'operator'
                      ? t('conversation.operator')
                      : t('conversation.assistant')}
                  </div>
                  <div className="text-sm">{msg.content}</div>
                  <div className="text-xs opacity-70 mt-1">
                    {format(new Date(msg.created_at), 'HH:mm', { locale: ru })}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {conversation.status !== 'closed' && (
          <div className="flex space-x-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
              placeholder={t('conversation.messagePlaceholder')}
              className="flex-1 px-3 py-2 border rounded-md"
            />
            <button
              onClick={handleSend}
              disabled={loading || !newMessage.trim()}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? t('conversation.sending') : t('conversation.send')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

