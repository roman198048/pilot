'use client';

import { useCallback, useMemo, useState } from 'react';
import { t } from '@/i18n/t';
import { UploadCloud, FileText, X } from 'lucide-react';

type TabKey =
  | 'chat'
  | 'summary'
  | 'detector'
  | 'writer'
  | 'flashcards'
  | 'slides'
  | 'search';

const tabs: TabKey[] = [
  'chat',
  'summary',
  'detector',
  'writer',
  'flashcards',
  'slides',
  'search',
];

export default function ToolCard() {
  const [activeTab, setActiveTab] = useState<TabKey>('chat');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [question, setQuestion] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const title = useMemo(
    () => t(`landing.toolCard.titles.${activeTab}`),
    [activeTab],
  );

  const handleFileChange = useCallback(
    (file: File | null) => {
      setSelectedFile(file);
    },
    [setSelectedFile],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      const file = e.dataTransfer.files?.[0];
      if (file) {
        handleFileChange(file);
      }
    },
    [handleFileChange],
  );

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && question.trim()) {
      e.preventDefault();
      setToast(t('landing.toolCard.input.toastNotAvailable'));
      setTimeout(() => setToast(null), 3000);
    }
  };

  return (
    <section className="bg-white/90 backdrop-blur-md border border-violet-100 shadow-xl shadow-violet-500/5 rounded-3xl px-3 py-3 sm:px-6 sm:py-6 lg:px-8 lg:py-7">
      <div className="border-b border-gray-100 mb-4 overflow-x-auto scrollbar-thin scrollbar-thumb-gray-300/60">
        <div className="inline-flex space-x-1 min-w-full sm:min-w-0">
          {tabs.map((key) => {
            const label = t(`landing.toolCard.tabs.${key}`);
            const isActive = key === activeTab;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm rounded-full whitespace-nowrap transition ${
                  isActive
                    ? 'bg-violet-600 text-white shadow-md shadow-violet-500/40'
                    : 'text-gray-600 hover:bg-violet-50'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-1 sm:px-2 lg:px-4 pb-3 sm:pb-4">
        <h2 className="text-base sm:text-lg lg:text-xl font-semibold text-center text-gray-900">
          {title}
        </h2>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 items-stretch">
        <div
          className="flex-1 rounded-2xl border-2 border-dashed border-violet-300 bg-violet-50/60 px-4 sm:px-6 py-6 sm:py-8 flex flex-col sm:flex-row items-center gap-4 cursor-pointer transition hover:border-violet-400 hover:bg-violet-50"
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => {
            const input = document.getElementById(
              'landing-file-input',
            ) as HTMLInputElement | null;
            input?.click();
          }}
        >
          <div className="flex-shrink-0 flex items-center justify-center">
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl bg-white shadow-md flex items-center justify-center text-violet-500">
                <FileText className="w-8 h-8" />
              </div>
              <div className="absolute -bottom-2 -right-2 w-9 h-9 rounded-xl bg-violet-600 text-white flex items-center justify-center shadow-lg">
                <UploadCloud className="w-5 h-5" />
              </div>
            </div>
          </div>
          <div className="flex-1 text-center sm:text-left space-y-1">
            <p className="text-sm sm:text-base text-gray-800">
              {t('landing.toolCard.dropzone.title')}{' '}
              <span className="inline-flex items-center border border-violet-300 text-violet-700 rounded-full px-3 py-1 text-xs sm:text-sm bg-white">
                {t('landing.toolCard.dropzone.button')}
              </span>
            </p>
            <p className="text-xs sm:text-[13px] text-gray-500">
              {t('landing.toolCard.dropzone.helper')}
            </p>
            {selectedFile && (
              <div className="mt-2 inline-flex items-center space-x-2 bg-white border border-violet-100 rounded-full px-3 py-1 text-xs sm:text-[13px] text-gray-700">
                <span className="truncate max-w-[180px] sm:max-w-[260px]">
                  {t('landing.toolCard.dropzone.selectedFilePrefix')}{' '}
                  {selectedFile.name}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleFileChange(null);
                    const input = document.getElementById(
                      'landing-file-input',
                    ) as HTMLInputElement | null;
                    if (input) input.value = '';
                  }}
                  className="p-1 rounded-full hover:bg-violet-50 text-gray-500"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <input
        id="landing-file-input"
        type="file"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0] ?? null;
          handleFileChange(file);
        }}
      />

      <div className="mt-4 sm:mt-5">
        <div className="relative">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder={t('landing.toolCard.input.placeholder')}
            className="w-full rounded-2xl border border-violet-300 focus:border-violet-500 focus:ring-2 focus:ring-violet-300 outline-none px-4 sm:px-5 py-3 text-sm sm:text-base bg-white/80"
          />
        </div>
        {toast && (
          <div className="mt-2 text-xs sm:text-[13px] text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
            {toast}
          </div>
        )}
      </div>
    </section>
  );
}


