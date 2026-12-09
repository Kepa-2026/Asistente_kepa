import React from 'react';
import { Download, FileCode, FileJson, FileText, Globe, X } from 'lucide-react';
import type { Conversation } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { exportConversation } from '../services/storage';

interface ExportModalProps {
  conversation: Conversation | null;
  assistantName: string;
  t: TranslationDict;
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  conversation,
  assistantName,
  t,
  onClose,
}) => {
  if (!conversation) return null;

  const formats: Array<{
    id: 'md' | 'json' | 'txt' | 'html';
    title: string;
    desc: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'md',
      title: t.exportModal.markdown,
      desc: t.exportModal.markdownDesc,
      icon: <FileCode className="w-5 h-5 accent-text" />,
    },
    {
      id: 'json',
      title: t.exportModal.json,
      desc: t.exportModal.jsonDesc,
      icon: <FileJson className="w-5 h-5 accent-text" />,
    },
    {
      id: 'txt',
      title: t.exportModal.text,
      desc: t.exportModal.textDesc,
      icon: <FileText className="w-5 h-5 accent-text" />,
    },
    {
      id: 'html',
      title: t.exportModal.html,
      desc: t.exportModal.htmlDesc,
      icon: <Globe className="w-5 h-5 accent-text" />,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
              {t.exportModal.title}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              {t.exportModal.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label={t.exportModal.close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2.5">
          {formats.map((fmt) => (
            <button
              key={fmt.id}
              type="button"
              onClick={() => {
                exportConversation(conversation, fmt.id, assistantName);
                onClose();
              }}
              className="w-full flex items-center justify-between gap-4 p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors text-left cursor-pointer"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="mt-0.5 shrink-0">{fmt.icon}</div>
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {fmt.title}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {fmt.desc}
                  </div>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium accent-text whitespace-nowrap shrink-0">
                <Download className="w-3.5 h-3.5" />
                {t.exportModal.download}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
