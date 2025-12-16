'use client';

import { useState } from 'react';
import { t } from '@/i18n/t';

interface Source {
  id: string;
  type: string;
  title: string;
  status: string;
  error?: string;
  created_at: string;
  chunks_count: string;
}

export default function KBPageClient({ initialSources, orgId }: { initialSources: Source[]; orgId: string }) {
  const [sources, setSources] = useState(initialSources);
  const [showAdd, setShowAdd] = useState(false);
  const [addType, setAddType] = useState<'file' | 'url' | 'text'>('file');
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleAddSource() {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('type', addType);
      formData.append('title', title);
      if (addType === 'url') formData.append('url', url);
      if (addType === 'text') formData.append('text', text);
      if (addType === 'file' && file) formData.append('file', file);

      const res = await fetch('/api/admin/kb/sources', {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        const newSource = await res.json();
        setSources([newSource, ...sources]);
        setShowAdd(false);
        setTitle('');
        setUrl('');
        setText('');
        setFile(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function getStatusLabel(status: string) {
    const map: Record<string, string> = {
      queued: t('kb.statusQueued'),
      processing: t('kb.statusProcessing'),
      ready: t('kb.statusReady'),
      failed: t('kb.statusFailed'),
    };
    return map[status] || status;
  }

  return (
    <div>
      <div className="mb-6">
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
        >
          {t('kb.addSource')}
        </button>
      </div>

      {showAdd && (
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">{t('kb.addSource')}</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">{t('kb.sourceType')}</label>
              <select
                value={addType}
                onChange={(e) => setAddType(e.target.value as any)}
                className="w-full px-3 py-2 border rounded-md"
              >
                <option value="file">{t('kb.uploadFile')}</option>
                <option value="url">{t('kb.addUrl')}</option>
                <option value="text">{t('kb.addText')}</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">{t('kb.sourceTitle')}</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 border rounded-md"
                placeholder={t('placeholders.sourceTitle')}
              />
            </div>

            {addType === 'file' && (
              <div>
                <label className="block text-sm font-medium mb-1">{t('kb.chooseFile')}</label>
                <input
                  type="file"
                  accept=".pdf,.docx,.txt"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="w-full px-3 py-2 border rounded-md"
                />
                <p className="text-sm text-gray-500 mt-1">{t('kb.fileTypesHint')}</p>
              </div>
            )}

            {addType === 'url' && (
              <div>
                <label className="block text-sm font-medium mb-1">{t('kb.sourceUrl')}</label>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="w-full px-3 py-2 border rounded-md"
                  placeholder={t('placeholders.url')}
                />
              </div>
            )}

            {addType === 'text' && (
              <div>
                <label className="block text-sm font-medium mb-1">{t('kb.sourceText')}</label>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  rows={10}
                  className="w-full px-3 py-2 border rounded-md"
                  placeholder={t('placeholders.text')}
                />
              </div>
            )}

            <div className="flex space-x-2">
              <button
                onClick={handleAddSource}
                disabled={loading || !title || (addType === 'file' && !file) || (addType === 'url' && !url) || (addType === 'text' && !text)}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? t('common.loading') : t('common.add')}
              </button>
              <button
                onClick={() => {
                  setShowAdd(false);
                  setTitle('');
                  setUrl('');
                  setText('');
                  setFile(null);
                }}
                className="bg-gray-200 px-4 py-2 rounded-md"
              >
                {t('common.cancel')}
              </button>
            </div>
          </div>
        </div>
      )}

      {sources.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <p className="text-gray-500">{t('pages.knowledgeBase.emptyTitle')}</p>
          <p className="text-gray-400 mt-2">{t('pages.knowledgeBase.emptySubtitle')}</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('kb.sourceTitle')}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('kb.sourceType')}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('common.status')}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('kb.chunksCount')}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('common.actions')}</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sources.map((source) => (
                <tr key={source.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{source.title}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{source.type}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`px-2 py-1 rounded text-xs ${
                      source.status === 'ready' ? 'bg-green-100 text-green-800' :
                      source.status === 'failed' ? 'bg-red-100 text-red-800' :
                      source.status === 'processing' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {getStatusLabel(source.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{source.chunks_count}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {source.status === 'failed' && (
                      <button
                        onClick={async () => {
                          const res = await fetch(`/api/admin/kb/sources/${source.id}/reprocess`, {
                            method: 'POST',
                          });
                          if (res.ok) {
                            window.location.reload();
                          }
                        }}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        {t('kb.reprocess')}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

