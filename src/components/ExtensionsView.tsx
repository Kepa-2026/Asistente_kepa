import React, { useState } from 'react';
import {
  Braces,
  Calculator,
  FileCode2,
  Globe,
  Play,
  Plus,
  StickyNote,
  Trash2,
  Webhook,
} from 'lucide-react';
import type {
  BuiltInExtensionState,
  CustomExtension,
  PromptTemplate,
  QuickNote,
} from '../types';
import type { TranslationDict } from '../i18n/translations';

interface ExtensionsViewProps {
  t: TranslationDict;
  builtIn: BuiltInExtensionState[];
  custom: CustomExtension[];
  notes: QuickNote[];
  templates: PromptTemplate[];
  onToggleBuiltIn: (id: BuiltInExtensionState['id']) => void;
  onAddCustom: (ext: Omit<CustomExtension, 'id'>) => void;
  onToggleCustom: (id: string) => void;
  onDeleteCustom: (id: string) => void;
  onAddNote: (title: string, content: string) => void;
  onDeleteNote: (id: string) => void;
  onAddTemplate: (tpl: Omit<PromptTemplate, 'id'>) => void;
  onDeleteTemplate: (id: string) => void;
  onTryCommandInChat: (commandExample: string) => void;
}

export const ExtensionsView: React.FC<ExtensionsViewProps> = ({
  t,
  builtIn,
  custom,
  notes,
  templates,
  onToggleBuiltIn,
  onAddCustom,
  onToggleCustom,
  onDeleteCustom,
  onAddNote,
  onDeleteNote,
  onAddTemplate,
  onDeleteTemplate,
  onTryCommandInChat,
}) => {
  const [subTab, setSubTab] = useState<'builtin' | 'custom' | 'notes' | 'templates'>('builtin');

  // Custom extension form
  const [extName, setExtName] = useState('');
  const [extTrigger, setExtTrigger] = useState('/');
  const [extDesc, setExtDesc] = useState('');
  const [extMode, setExtMode] = useState<'prompt' | 'webhook'>('prompt');
  const [extPrefix, setExtPrefix] = useState('');
  const [extWebhook, setExtWebhook] = useState('');

  // Note form
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');

  // Template form
  const [tplName, setTplName] = useState('');
  const [tplTrigger, setTplTrigger] = useState('/');
  const [tplPrompt, setTplPrompt] = useState('');

  const builtInMeta: Record<
    BuiltInExtensionState['id'],
    {
      icon: React.ReactNode;
      tileClass: string;
      info: { name: string; desc: string; example: string };
    }
  > = {
    calculator: {
      icon: <Calculator className="w-5 h-5" />,
      tileClass: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border-emerald-200/80 dark:border-emerald-800/70',
      info: t.extensions.builtin.calculator,
    },
    notes: {
      icon: <StickyNote className="w-5 h-5" />,
      tileClass: 'bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border-amber-200/80 dark:border-amber-800/70',
      info: t.extensions.builtin.notes,
    },
    web_reader: {
      icon: <Globe className="w-5 h-5" />,
      tileClass: 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border-blue-200/80 dark:border-blue-800/70',
      info: t.extensions.builtin.web_reader,
    },
    formatter: {
      icon: <Braces className="w-5 h-5" />,
      tileClass: 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border-rose-200/80 dark:border-rose-800/70',
      info: t.extensions.builtin.formatter,
    },
    templates: {
      icon: <FileCode2 className="w-5 h-5" />,
      tileClass: 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border-indigo-200/80 dark:border-indigo-800/70',
      info: t.extensions.builtin.templates,
    },
  };

  const handleSaveCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!extName.trim() || !extTrigger.trim()) return;
    const cleanTrigger = extTrigger.trim().startsWith('/')
      ? extTrigger.trim().toLowerCase()
      : `/${extTrigger.trim().toLowerCase()}`;
    onAddCustom({
      name: extName.trim(),
      trigger: cleanTrigger,
      description: extDesc.trim(),
      mode: extMode,
      promptPrefix: extPrefix.trim(),
      webhookUrl: extWebhook.trim(),
      enabled: true,
    });
    setExtName('');
    setExtTrigger('/');
    setExtDesc('');
    setExtPrefix('');
    setExtWebhook('');
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteContent.trim()) return;
    onAddNote(noteTitle.trim() || noteContent.trim().slice(0, 32), noteContent.trim());
    setNoteTitle('');
    setNoteContent('');
  };

  const handleSaveTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tplName.trim() || !tplTrigger.trim() || !tplPrompt.trim()) return;
    const cleanTrigger = tplTrigger.trim().startsWith('/')
      ? tplTrigger.trim().toLowerCase()
      : `/${tplTrigger.trim().toLowerCase()}`;
    onAddTemplate({
      name: tplName.trim(),
      trigger: cleanTrigger,
      prompt: tplPrompt.trim(),
    });
    setTplName('');
    setTplTrigger('/');
    setTplPrompt('');
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 sm:py-8">
      <div className="max-w-4xl mx-auto space-y-5 sm:space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {t.extensions.title}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 max-w-2xl">
            {t.extensions.subtitle}
          </p>
        </div>

        {/* Segmented tab bar */}
        <div className="max-w-full overflow-x-auto">
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {(
              [
                { id: 'builtin', label: t.extensions.builtinTab },
                { id: 'custom', label: t.extensions.customTab },
                { id: 'notes', label: `${t.extensions.notesTab} (${notes.length})` },
                { id: 'templates', label: `${t.extensions.templatesTab} (${templates.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id)}
                className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  subTab === tab.id
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Built-in extensions */}
        {subTab === 'builtin' && (
          <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            {builtIn.map((ext) => {
              const meta = builtInMeta[ext.id];
              return (
                <div
                  key={ext.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${meta.tileClass}`}
                    >
                      {meta.icon}
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-sm">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {meta.info.name}
                        </span>
                        <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {ext.enabled ? t.extensions.enabled : t.extensions.disabled}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {meta.info.desc}
                      </p>
                      <div className="pt-1 flex flex-wrap items-center gap-3 text-xs">
                        <code className="font-mono text-slate-700 dark:text-slate-300">
                          {meta.info.example}
                        </code>
                        {ext.enabled && (
                          <button
                            type="button"
                            onClick={() => onTryCommandInChat(meta.info.example)}
                            className="inline-flex items-center gap-1 font-medium accent-text hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <Play className="w-3 h-3" />
                            <span>Run</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={ext.enabled}
                    onClick={() => onToggleBuiltIn(ext.id)}
                    className={`w-11 h-6 rounded-full transition-colors relative shrink-0 cursor-pointer ${
                      ext.enabled ? 'accent-bg' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`block w-4 h-4 rounded-full bg-white transition-transform ${
                        ext.enabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Custom extensions */}
        {subTab === 'custom' && (
          <div className="space-y-6">
            <form
              onSubmit={handleSaveCustom}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
            >
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {t.extensions.createCustom}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    {t.extensions.nameLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={extName}
                    onChange={(e) => setExtName(e.target.value)}
                    placeholder="Legal Translator"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-slate-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    {t.extensions.triggerLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={extTrigger}
                    onChange={(e) => setExtTrigger(e.target.value)}
                    placeholder="/legal"
                    className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-slate-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    {t.extensions.descLabel}
                  </label>
                  <input
                    type="text"
                    value={extDesc}
                    onChange={(e) => setExtDesc(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-slate-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    {t.extensions.modeLabel}
                  </label>
                  <select
                    value={extMode}
                    onChange={(e) => setExtMode(e.target.value as 'prompt' | 'webhook')}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-slate-400"
                  >
                    <option value="prompt">{t.extensions.modePrompt}</option>
                    <option value="webhook">{t.extensions.modeWebhook}</option>
                  </select>
                </div>
              </div>

              {extMode === 'prompt' ? (
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    {t.extensions.promptPrefixLabel}
                  </label>
                  <textarea
                    rows={3}
                    value={extPrefix}
                    onChange={(e) => setExtPrefix(e.target.value)}
                    placeholder="Translate and adapt the following text using formal legal terminology:"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-slate-400"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    {t.extensions.webhookUrlLabel}
                  </label>
                  <input
                    type="url"
                    required
                    value={extWebhook}
                    onChange={(e) => setExtWebhook(e.target.value)}
                    placeholder="https://api.example.com/hook"
                    className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-slate-400"
                  />
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium accent-bg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{t.extensions.saveExtension}</span>
                </button>
              </div>
            </form>

            {custom.length > 0 && (
              <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                {custom.map((item) => (
                  <div key={item.id} className="p-4 flex items-center justify-between gap-4">
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 text-sm">
                        <Webhook className="w-4 h-4 accent-text shrink-0" />
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {item.name}
                        </span>
                        <span className="text-slate-300 dark:text-slate-700">·</span>
                        <code className="font-mono text-xs text-slate-600 dark:text-slate-300">
                          {item.trigger}
                        </code>
                        <span className="text-slate-300 dark:text-slate-700">·</span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {item.mode}
                        </span>
                      </div>
                      {item.description && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {item.description}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={item.enabled}
                        onClick={() => onToggleCustom(item.id)}
                        className={`w-10 h-5 rounded-full transition-colors relative cursor-pointer ${
                          item.enabled ? 'accent-bg' : 'bg-slate-300 dark:bg-slate-700'
                        }`}
                      >
                        <span
                          className={`block w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                            item.enabled ? 'translate-x-5' : 'translate-x-1'
                          }`}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteCustom(item.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        title={t.extensions.delete}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Notes tab */}
        {subTab === 'notes' && (
          <div className="space-y-5">
            <form
              onSubmit={handleSaveNote}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
            >
              <input
                type="text"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder={t.extensions.noteTitlePlaceholder}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-slate-400"
              />
              <textarea
                rows={3}
                required
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                placeholder={t.extensions.noteContentPlaceholder}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-slate-400"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium accent-bg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{t.extensions.addNote}</span>
                </button>
              </div>
            </form>

            {notes.length > 0 && (
              <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                {notes.map((n) => (
                  <div key={n.id} className="p-4 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {n.title}
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 whitespace-pre-wrap">
                        {n.content}
                      </p>
                      <div className="text-xs text-slate-400 tabular-nums mt-1.5">
                        {new Date(n.createdAt).toLocaleString()}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteNote(n.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Templates tab */}
        {subTab === 'templates' && (
          <div className="space-y-5">
            <form
              onSubmit={handleSaveTemplate}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={tplName}
                  onChange={(e) => setTplName(e.target.value)}
                  placeholder={t.extensions.templateNamePlaceholder}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-slate-400"
                />
                <input
                  type="text"
                  required
                  value={tplTrigger}
                  onChange={(e) => setTplTrigger(e.target.value)}
                  placeholder={t.extensions.templateTriggerPlaceholder}
                  className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-slate-400"
                />
              </div>
              <textarea
                rows={3}
                required
                value={tplPrompt}
                onChange={(e) => setTplPrompt(e.target.value)}
                placeholder={t.extensions.templatePromptPlaceholder}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-slate-400"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium accent-bg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{t.extensions.addTemplate}</span>
                </button>
              </div>
            </form>

            <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              {templates.map((tpl) => (
                <div key={tpl.id} className="p-4 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {tpl.name}
                      </span>
                      <span className="text-slate-300 dark:text-slate-700">·</span>
                      <code className="font-mono text-xs accent-text">{tpl.trigger}</code>
                    </div>
                    <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-1.5 whitespace-pre-wrap">
                      {tpl.prompt}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteTemplate(tpl.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
