// src/app/widget.js/route.ts
import { NextResponse } from 'next/server';

const widgetCode = `
(function() {
  if (window.SupportPilotWidget) return;
  
  const config = window.SupportPilot || {};
  const baseUrl = config.baseUrl || window.location.origin;
  const orgKey = config.orgKey;
  
  if (!orgKey) {
    console.error('SupportPilot: orgKey не указан');
    return;
  }

  // Генерируем visitorId
  let visitorId = localStorage.getItem('sp_visitor_id');
  if (!visitorId) {
    visitorId = 'vis_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
    localStorage.setItem('sp_visitor_id', visitorId);
  }

  let conversationId = null;
  let isOpen = false;
  let isLoading = false;

  // Создаём DOM элементы
  const widget = document.createElement('div');
  widget.id = 'sp-widget';
  widget.innerHTML = \`
    <div id="sp-launcher" style="
      position: fixed;
      bottom: 20px;
      right: 20px;
      width: 60px;
      height: 60px;
      background: #2563eb;
      border-radius: 50%;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: bold;
      z-index: 10000;
      transition: transform 0.2s;
    ">💬</div>
    <div id="sp-chat" style="
      position: fixed;
      bottom: 90px;
      right: 20px;
      width: 380px;
      height: 500px;
      background: white;
      border-radius: 12px;
      box-shadow: 0 8px 24px rgba(0,0,0,0.2);
      display: none;
      flex-direction: column;
      z-index: 10001;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    ">
      <div style="
        background: #2563eb;
        color: white;
        padding: 16px;
        border-radius: 12px 12px 0 0;
        font-weight: 600;
        display: flex;
        justify-content: space-between;
        align-items: center;
      ">
        <div>
          <div>Поддержка</div>
          <div style="font-size: 12px; opacity: 0.9;">Онлайн</div>
        </div>
        <button id="sp-close" style="
          background: none;
          border: none;
          color: white;
          font-size: 20px;
          cursor: pointer;
          padding: 0;
          width: 24px;
          height: 24px;
        ">×</button>
      </div>
      <div id="sp-messages" style="
        flex: 1;
        overflow-y: auto;
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      "></div>
      <div id="sp-typing" style="
        padding: 0 16px 8px;
        color: #666;
        font-size: 12px;
        display: none;
      ">Печатает…</div>
      <div style="
        border-top: 1px solid #e5e7eb;
        padding: 12px;
        display: flex;
        gap: 8px;
      ">
        <input
          id="sp-input"
          type="text"
          placeholder="Напишите вопрос…"
          style="
            flex: 1;
            padding: 8px 12px;
            border: 1px solid #d1d5db;
            border-radius: 6px;
            font-size: 14px;
          "
        />
        <button id="sp-send" style="
          background: #2563eb;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 6px;
          cursor: pointer;
          font-size: 14px;
        ">Отправить</button>
      </div>
      <button id="sp-handoff" style="
        margin: 0 12px 12px;
        background: #dc2626;
        color: white;
        border: none;
        padding: 8px;
        border-radius: 6px;
        cursor: pointer;
        font-size: 13px;
        display: none;
      ">Позвать оператора</button>
    </div>
  \`;

  document.body.appendChild(widget);

  const launcher = document.getElementById('sp-launcher');
  const chat = document.getElementById('sp-chat');
  const closeBtn = document.getElementById('sp-close');
  const messagesDiv = document.getElementById('sp-messages');
  const input = document.getElementById('sp-input');
  const sendBtn = document.getElementById('sp-send');
  const typingDiv = document.getElementById('sp-typing');
  const handoffBtn = document.getElementById('sp-handoff');

  function addMessage(text, role) {
    const msg = document.createElement('div');
    msg.style.cssText = \`
      padding: 8px 12px;
      border-radius: 8px;
      max-width: 80%;
      word-wrap: break-word;
      font-size: 14px;
      \${role === 'user' 
        ? 'background: #e5e7eb; align-self: flex-end;' 
        : 'background: #dbeafe; align-self: flex-start;'}
    \`;
    msg.textContent = text;
    messagesDiv.appendChild(msg);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
  }

  function showTyping() {
    typingDiv.style.display = 'block';
  }

  function hideTyping() {
    typingDiv.style.display = 'none';
  }

  async function sendMessage() {
    const text = input.value.trim();
    if (!text || isLoading) return;

    addMessage(text, 'user');
    input.value = '';
    isLoading = true;
    showTyping();
    handoffBtn.style.display = 'none';

    try {
      const res = await fetch(baseUrl + '/api/widget/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orgKey: orgKey,
          visitorId: visitorId,
          conversationId: conversationId,
          message: text,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Ошибка отправки');
      }

      conversationId = data.conversationId;
      hideTyping();
      addMessage(data.answer, 'assistant');

      if (data.shouldHandoff || data.confidence < 0.55) {
        handoffBtn.style.display = 'block';
      }
    } catch (err) {
      hideTyping();
      addMessage('Не удалось отправить. Попробуйте ещё раз.', 'assistant');
    } finally {
      isLoading = false;
    }
  }

  async function requestHandoff() {
    if (isLoading) return;
    isLoading = true;
    handoffBtn.style.display = 'none';
    addMessage('Ок. Подключаем оператора.', 'assistant');
    
    // Отправляем специальное сообщение с запросом оператора
    try {
      const res = await fetch(baseUrl + '/api/widget/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orgKey: orgKey,
          visitorId: visitorId,
          conversationId: conversationId,
          message: 'ПОЗВАТЬ ОПЕРАТОРА',
        }),
      });
      const data = await res.json();
      conversationId = data.conversationId;
    } catch (err) {
      console.error(err);
    } finally {
      isLoading = false;
    }
  }

  // Приветственное сообщение
  function showIntro() {
    addMessage('Здравствуйте! Я помогу по базе знаний. Если не найду ответ — позову оператора.', 'assistant');
  }

  launcher.addEventListener('click', () => {
    isOpen = !isOpen;
    chat.style.display = isOpen ? 'flex' : 'none';
    if (isOpen && messagesDiv.children.length === 0) {
      showIntro();
    }
  });

  closeBtn.addEventListener('click', () => {
    isOpen = false;
    chat.style.display = 'none';
  });

  sendBtn.addEventListener('click', sendMessage);
  input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
  });
  handoffBtn.addEventListener('click', requestHandoff);

  window.SupportPilotWidget = { open: () => { isOpen = true; chat.style.display = 'flex'; } };
})();
`;

export async function GET() {
  return new NextResponse(widgetCode, {
    headers: {
      'Content-Type': 'application/javascript',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}

