import React, { useRef, useState } from 'react';
import {
  Check,
  Download,
  MessageSquare,
  Pencil,
  Pin,
  Plus,
  Puzzle,
  Search,
  Settings,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { Conversation } from '../types';
import type { TranslationDict } from '../i18n/translations';

export type ActiveTab = 'chat' | 'extensions' | 'settings';

interface SidebarProps {
  conversations: Conversation[];
  activeChatId: string | null;
  activeTab: ActiveTab;
  assistantName: string;
  isOpenMobile: boolean;
  isCollapsedDesktop: boolean;
  t: TranslationDict;
  onSelectChat: (id: string) => void;
  onNewChat: () => void;
  onDeleteChat: (id: string) => void;
  onTogglePin: (id: string) => void;
  onRenameChat: (id: string, title: string) => void;
  onClearAll: () => void;
  onExportAll: () => void;
  onImportBackup: (file: File) => void;
  onChangeTab: (tab: ActiveTab) => void;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  conversations,
  activeChatId,
  activeTab,
  assistantName,
  isOpenMobile,
  isCollapsedDesktop,
  t,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  onTogglePin,
  onRenameChat,
  onClearAll,
  onExportAll,
  onImportBackup,
  onChangeTab,
  onCloseMobile,
}) => {
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filtered = conversations.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.title.toLowerCase().includes(q) ||
      c.messages.some((m) => m.content.toLowerCase().includes(q))
    );
  });

  const pinned = filtered.filter((c) => c.pinned);
  const recent = filtered.filter((c) => !c.pinned);

  const startRename = (c: Conversation) => {
    setEditingId(c.id);
    setEditingTitle(c.title);
  };

  const commitRename = (id: string) => {
    const clean = editingTitle.trim();
    if (clean) {
      onRenameChat(id, clean);
    }
    setEditingId(null);
  };

  const renderChatRow = (chat: Conversation) => {
    const isActive = activeTab === 'chat' && activeChatId === chat.id;
    const isEditing = editingId === chat.id;

    return (
      <div
        key={chat.id}
        className={`group flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
          isActive
            ? 'bg-slate-200/75 dark:bg-slate-800 text-slate-950 dark:text-white font-medium'
            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/50'
        }`}
      >
        {isEditing ? (
          <div className="flex items-center gap-1 flex-1 min-w-0">
            <input
              type="text"
              value={editingTitle}
              onChange={(e) => setEditingTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitRename(chat.id);
                if (e.key === 'Escape') setEditingId(null);
              }}
              autoFocus
              className="w-full px-2 py-0.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => commitRename(chat.id)}
              className="p-1 text-emerald-600 dark:text-emerald-400 cursor-pointer"
              aria-label="Save"
            >
              <Check className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              onSelectChat(chat.id);
              onChangeTab('chat');
              onCloseMobile();
            }}
            className="flex-1 min-w-0 text-left cursor-pointer"
          >
            <div className="truncate leading-snug">{chat.title}</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5 truncate">
              {chat.messages.length} {t.sidebar.messagesCount} ·{' '}
              {new Date(chat.updatedAt).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </div>
          </button>
        )}

        {!isEditing && (
          <div className="flex items-center gap-0.5 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:focus-within:opacity-100 transition-opacity shrink-0">
            <button
              type="button"
              onClick={() => onTogglePin(chat.id)}
              title={chat.pinned ? t.sidebar.unpinChat : t.sidebar.pinChat}
              className={`p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer ${
                chat.pinned ? 'accent-text opacity-100' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Pin className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => startRename(chat)}
              title={t.sidebar.renameChat}
              className="p-1 rounded text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDeleteChat(chat.id)}
              title={t.sidebar.deleteChat}
              className="p-1 rounded text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    );
  };

  const sidebarContent = (
    <aside className="w-[85vw] max-w-[300px] sm:w-[276px] h-full flex flex-col border-r border-slate-200/90 dark:border-slate-800/90 bg-slate-50/95 dark:bg-slate-900/95 shrink-0">
      {/* Brand + Close mobile */}
      <div className="px-4 h-14 flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800/80 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl accent-gradient flex items-center justify-center shadow-xs shrink-0">
            <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 text-white" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3L4 8.5v7L12 21l8-5.5v-7L12 3z" />
              <path d="M12 12l8-3.5M12 12v9M12 12L4 8.5" />
            </svg>
          </div>
          <span className="font-display font-bold text-lg tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0">
            {assistantName || t.appName}
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Primary CTA + Search */}
      <div className="p-3 space-y-2.5 shrink-0">
        <button
          type="button"
          onClick={() => {
            onNewChat();
            onChangeTab('chat');
            onCloseMobile();
          }}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold accent-gradient shadow-sm hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{t.sidebar.newChat}</span>
        </button>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.sidebar.searchPlaceholder}
            className="w-full pl-8 pr-3 py-2 text-base sm:text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-slate-400 dark:focus:border-slate-600"
          />
        </div>
      </div>

      {/* History list */}
      <div className="flex-1 overflow-y-auto px-2.5 py-1 space-y-4">
        {conversations.length === 0 ? (
          <div className="px-3 py-8 text-center">
            <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.sidebar.emptyHistory}
            </p>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 leading-relaxed">
              {t.sidebar.emptyHistoryHint}
            </p>
          </div>
        ) : (
          <>
            {pinned.length > 0 && (
              <div>
                <div className="px-2 pb-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {t.sidebar.pinned}
                </div>
                <div className="space-y-0.5">{pinned.map(renderChatRow)}</div>
              </div>
            )}
            {recent.length > 0 && (
              <div>
                <div className="px-2 pb-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {t.sidebar.recent}
                </div>
                <div className="space-y-0.5">{recent.map(renderChatRow)}</div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Backup / Clear utility row */}
      <div className="px-3 py-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-1 text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
        <button
          type="button"
          onClick={onExportAll}
          className="inline-flex items-center gap-1 px-2 py-1 rounded hover:bg-slate-200/70 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3 h-3" />
          <span>{t.sidebar.exportAll}</span>
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1 px-2 py-1 rounded hover:bg-slate-200/70 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Upload className="w-3 h-3" />
          <span>{t.sidebar.importBackup}</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onImportBackup(file);
            e.target.value = '';
          }}
        />

        {conversations.length > 0 && (
          <button
            type="button"
            onClick={() => {
              if (confirmClear) {
                onClearAll();
                setConfirmClear(false);
              } else {
                setConfirmClear(true);
                setTimeout(() => setConfirmClear(false), 3000);
              }
            }}
            className={`px-2 py-1 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              confirmClear
                ? 'bg-rose-600 text-white'
                : 'hover:bg-slate-200/70 dark:hover:bg-slate-800 hover:text-rose-600 dark:hover:text-rose-400'
            }`}
            title={t.sidebar.clearConfirm}
          >
            {confirmClear ? '?' : <Trash2 className="w-3 h-3" />}
          </button>
        )}
      </div>

      {/* Bottom workspace navigation */}
      <nav className="p-2.5 border-t border-slate-200 dark:border-slate-800 space-y-1 shrink-0">
        {(
          [
            {
              id: 'chat',
              label: t.nav.chat,
              icon: <MessageSquare className="w-4 h-4" />,
              tile: 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400',
            },
            {
              id: 'extensions',
              label: t.nav.extensions,
              icon: <Puzzle className="w-4 h-4" />,
              tile: 'bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400',
            },
            {
              id: 'settings',
              label: t.nav.settings,
              icon: <Settings className="w-4 h-4" />,
              tile: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400',
            },
          ] as const
        ).map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onChangeTab(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'accent-soft accent-text'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/60'
              }`}
            >
              <span
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                  active ? 'accent-bg' : item.tile
                }`}
              >
                {item.icon}
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );

  return (
    <>
      {!isCollapsedDesktop && <div className="hidden lg:block h-full">{sidebarContent}</div>}
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-40 lg:hidden flex bg-slate-950/50 backdrop-blur-[2px]"
          onClick={onCloseMobile}
        >
          <div className="h-full" onClick={(e) => e.stopPropagation()}>
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
