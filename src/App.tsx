import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowRight,
  Braces,
  Calculator,
  Check,
  Cloud,
  Copy,
  Cpu,
  Database,
  Download,
  FileOutput,
  Globe,
  Menu,
  MessageSquare,
  Mic,
  MicOff,
  Moon,
  Palette,
  PanelLeft,
  PanelLeftClose,
  Pencil,
  Puzzle,
  RefreshCw,
  Send,
  Settings,
  SlidersHorizontal,
  Square,
  StickyNote,
  Sun,
  Trash2,
  User,
  Volume2,
  VolumeX,
  Webhook,
} from 'lucide-react';
import type {
  AccentColor,
  AppSettings,
  BuiltInExtensionState,
  ChatMessage,
  Conversation,
  CustomExtension,
  FontScale,
  LanguageCode,
  PromptTemplate,
  ProviderKind,
  QuickNote,
} from './types';
import {
  LANGUAGE_LABELS,
  SPEECH_LOCALES,
  TRANSLATIONS,
  matchVoiceCommand,
} from './i18n/translations';
import {
  DEFAULT_SETTINGS,
  exportAllBackup,
  loadActiveChatId,
  loadBuiltInExtensions,
  loadConversations,
  loadCustomExtensions,
  loadNotes,
  loadSettings,
  loadTemplates,
  saveActiveChatId,
  saveBuiltInExtensions,
  saveConversations,
  saveCustomExtensions,
  saveNotes,
  saveSettings,
  saveTemplates,
} from './services/storage';
import { getActiveModelMeta, streamAssistantReply } from './services/aiClient';
import { processInputWithExtensions } from './services/extensions';
import { Sidebar, type ActiveTab } from './components/Sidebar';
import { MarkdownContent } from './components/MarkdownContent';
import { ExportModal } from './components/ExportModal';
import { ExtensionsView } from './components/ExtensionsView';
import { SettingsView } from './components/SettingsView';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
  resultIndex: number;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function stripMarkdownForSpeech(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, ' code block ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]+\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_~#>]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const STARTER_STYLES = [
  {
    icon: Globe,
    tile: 'bg-blue-100/80 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800/70',
    cardHover: 'hover:border-blue-300 dark:hover:border-blue-700 hover:bg-blue-50/30 dark:hover:bg-blue-950/20',
  },
  {
    icon: Calculator,
    tile: 'bg-emerald-100/80 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/70',
    cardHover: 'hover:border-emerald-300 dark:hover:border-emerald-700 hover:bg-emerald-50/30 dark:hover:bg-emerald-950/20',
  },
  {
    icon: Cpu,
    tile: 'bg-indigo-100/80 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800/70',
    cardHover: 'hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-indigo-50/30 dark:hover:bg-indigo-950/20',
  },
  {
    icon: StickyNote,
    tile: 'bg-amber-100/80 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800/70',
    cardHover: 'hover:border-amber-300 dark:hover:border-amber-700 hover:bg-amber-50/30 dark:hover:bg-amber-950/20',
  },
];

const ACCENT_OPTIONS: Array<{ id: AccentColor; hex: string; label: string }> = [
  { id: 'cobalt', hex: '#2563eb', label: 'Cobalt' },
  { id: 'teal', hex: '#0d9488', label: 'Teal' },
  { id: 'amber', hex: '#d97706', label: 'Amber' },
  { id: 'rose', hex: '#e11d48', label: 'Rose' },
  { id: 'iris', hex: '#4f46e5', label: 'Iris' },
  { id: 'graphite', hex: '#334155', label: 'Graphite' },
];

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [conversations, setConversations] = useState<Conversation[]>(() => loadConversations());
  const [activeChatId, setActiveChatId] = useState<string | null>(() => loadActiveChatId());
  const [builtInExts, setBuiltInExts] = useState<BuiltInExtensionState[]>(() =>
    loadBuiltInExtensions()
  );
  const [customExts, setCustomExts] = useState<CustomExtension[]>(() => loadCustomExtensions());
  const [notes, setNotes] = useState<QuickNote[]>(() => loadNotes());
  const [templates, setTemplates] = useState<PromptTemplate[]>(() => loadTemplates());

  const [activeTab, setActiveTab] = useState<ActiveTab>('chat');
  const [sidebarOpenMobile, setSidebarOpenMobile] = useState(false);
  const [sidebarCollapsedDesktop, setSidebarCollapsedDesktop] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [quickThemeOpen, setQuickThemeOpen] = useState(false);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [toastNotice, setToastNotice] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const t = TRANSLATIONS[settings.language];

  const activeChat = useMemo(
    () => conversations.find((c) => c.id === activeChatId) ?? null,
    [conversations, activeChatId]
  );

  const showToast = useCallback((msg: string) => {
    setToastNotice(msg);
    setTimeout(() => {
      setToastNotice((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-accent', settings.ui.accent);
    root.lang = settings.language;

    const applyTheme = () => {
      const prefersDark =
        window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      const shouldDark =
        settings.ui.theme === 'dark' || (settings.ui.theme === 'system' && prefersDark);
      root.classList.toggle('dark', shouldDark);
    };

    applyTheme();
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    media.addEventListener('change', applyTheme);
    return () => media.removeEventListener('change', applyTheme);
  }, [settings.ui.theme, settings.ui.accent, settings.language]);

  useEffect(() => saveSettings(settings), [settings]);
  useEffect(() => saveConversations(conversations), [conversations]);
  useEffect(() => saveActiveChatId(activeChatId), [activeChatId]);
  useEffect(() => saveBuiltInExtensions(builtInExts), [builtInExts]);
  useEffect(() => saveCustomExtensions(customExts), [customExts]);
  useEffect(() => saveNotes(notes), [notes]);
  useEffect(() => saveTemplates(templates), [templates]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChat?.messages.length, isStreaming]);

  const handleChatScroll = () => {
    const el = chatScrollRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBottom(distanceFromBottom > 160);
  };

  const stopSpeaking = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingMessageId(null);
  }, []);

  const speakText = useCallback(
    (text: string, messageId?: string) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();

      const clean = stripMarkdownForSpeech(text);
      if (!clean) return;

      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.lang = SPEECH_LOCALES[settings.language];
      utterance.rate = settings.voice.rate;
      utterance.pitch = settings.voice.pitch;

      if (settings.voice.voiceURI) {
        const found = window.speechSynthesis
          .getVoices()
          .find((v) => v.voiceURI === settings.voice.voiceURI);
        if (found) utterance.voice = found;
      }

      utterance.onend = () => setSpeakingMessageId(null);
      utterance.onerror = () => setSpeakingMessageId(null);
      setSpeakingMessageId(messageId ?? 'sample');
      window.speechSynthesis.speak(utterance);
    },
    [settings.language, settings.voice.pitch, settings.voice.rate, settings.voice.voiceURI]
  );

  const handleNewChat = useCallback(() => {
    stopSpeaking();
    setActiveChatId(null);
    setActiveTab('chat');
  }, [stopSpeaking]);

  const sendMessage = useCallback(
    async (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed || isStreaming) return;

      setInput('');
      setActiveTab('chat');

      const now = Date.now();
      const userMessage: ChatMessage = {
        id: `msg-${now}-u`,
        role: 'user',
        content: trimmed,
        createdAt: now,
      };

      let targetChatId = activeChatId;
      let baseMessages: ChatMessage[] = [];

      if (!targetChatId || !conversations.some((c) => c.id === targetChatId)) {
        targetChatId = `chat-${now}`;
        const newChat: Conversation = {
          id: targetChatId,
          title: trimmed.slice(0, 46) + (trimmed.length > 46 ? '...' : ''),
          createdAt: now,
          updatedAt: now,
          messages: [userMessage],
        };
        baseMessages = [userMessage];
        setConversations((prev) => [newChat, ...prev]);
        setActiveChatId(targetChatId);
      } else {
        const existing = conversations.find((c) => c.id === targetChatId);
        baseMessages = [...(existing?.messages || []), userMessage];
        setConversations((prev) =>
          prev.map((c) =>
            c.id === targetChatId
              ? {
                  ...c,
                  title:
                    c.messages.length === 0
                      ? trimmed.slice(0, 46) + (trimmed.length > 46 ? '...' : '')
                      : c.title,
                  updatedAt: now,
                  messages: [...c.messages, userMessage],
                }
              : c
          )
        );
      }

      try {
        const extResult = await processInputWithExtensions({
          rawInput: trimmed,
          builtIn: builtInExts,
          custom: customExts,
          notes,
          templates,
          language: settings.language,
        });

        if (extResult.newNote) {
          setNotes((prev) => [extResult.newNote!, ...prev]);
        }

        if (extResult.handledLocally) {
          const localReplyMsg: ChatMessage = {
            id: `msg-${Date.now()}-ext`,
            role: 'assistant',
            content: extResult.localReply || '',
            createdAt: Date.now(),
            providerLabel: extResult.extensionTag || 'Extension',
            modelLabel: 'local',
            latencyMs: 1,
            extensionTag: extResult.extensionTag,
          };
          setConversations((prev) =>
            prev.map((c) =>
              c.id === targetChatId
                ? { ...c, updatedAt: Date.now(), messages: [...c.messages, localReplyMsg] }
                : c
            )
          );
          if (settings.voice.autoReadResponses && localReplyMsg.content) {
            speakText(localReplyMsg.content, localReplyMsg.id);
          }
          return;
        }

        const effectivePrompt = extResult.transformedPrompt ?? trimmed;
        const messagesForModel = baseMessages.map((m, idx) =>
          idx === baseMessages.length - 1 ? { ...m, content: effectivePrompt } : m
        );

        const assistantId = `msg-${Date.now()}-a`;
        const meta = getActiveModelMeta(settings.provider);
        const placeholderMsg: ChatMessage = {
          id: assistantId,
          role: 'assistant',
          content: '',
          createdAt: Date.now(),
          providerLabel: meta.providerLabel,
          modelLabel: meta.modelLabel,
          extensionTag: extResult.extensionTag,
        };

        setConversations((prev) =>
          prev.map((c) =>
            c.id === targetChatId
              ? { ...c, updatedAt: Date.now(), messages: [...c.messages, placeholderMsg] }
              : c
          )
        );

        const controller = new AbortController();
        abortControllerRef.current = controller;
        setIsStreaming(true);

        const result = await streamAssistantReply({
          messages: messagesForModel,
          provider: settings.provider,
          systemPrompt: settings.ui.systemPrompt,
          language: settings.language,
          replyInUiLanguage: settings.ui.replyInUiLanguage,
          signal: controller.signal,
          onToken: (partial) => {
            setConversations((prev) =>
              prev.map((c) =>
                c.id === targetChatId
                  ? {
                      ...c,
                      messages: c.messages.map((m) =>
                        m.id === assistantId ? { ...m, content: partial } : m
                      ),
                    }
                  : c
              )
            );
          },
        });

        setConversations((prev) =>
          prev.map((c) =>
            c.id === targetChatId
              ? {
                  ...c,
                  updatedAt: Date.now(),
                  messages: c.messages.map((m) =>
                    m.id === assistantId
                      ? {
                          ...m,
                          content: result.fullText,
                          latencyMs: result.latencyMs,
                          providerLabel: result.providerLabel,
                          modelLabel: result.modelLabel,
                        }
                      : m
                  ),
                }
              : c
          )
        );

        if (settings.voice.autoReadResponses && result.fullText) {
          speakText(result.fullText, assistantId);
        }
      } catch (err) {
        const isAbort = err instanceof Error && err.name === 'AbortError';
        if (!isAbort) {
          const msgText =
            err instanceof Error ? err.message : 'Unable to reach AI endpoint.';
          setConversations((prev) =>
            prev.map((c) => {
              if (c.id !== targetChatId) return c;
              const last = c.messages[c.messages.length - 1];
              if (last && last.role === 'assistant' && !last.content) {
                return {
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === last.id
                      ? { ...m, content: `${t.chat.errorPrefix}: ${msgText}`, error: true }
                      : m
                  ),
                };
              }
              return {
                ...c,
                messages: [
                  ...c.messages,
                  {
                    id: `msg-${Date.now()}-err`,
                    role: 'assistant',
                    content: `${t.chat.errorPrefix}: ${msgText}`,
                    createdAt: Date.now(),
                    error: true,
                  },
                ],
              };
            })
          );
        }
      } finally {
        setIsStreaming(false);
        abortControllerRef.current = null;
      }
    },
    [
      activeChatId,
      builtInExts,
      conversations,
      customExts,
      isStreaming,
      notes,
      settings.language,
      settings.provider,
      settings.ui.replyInUiLanguage,
      settings.ui.systemPrompt,
      settings.voice.autoReadResponses,
      speakText,
      t.chat.errorPrefix,
      templates,
    ]
  );

  const handleVoiceTranscript = useCallback(
    (finalTranscript: string) => {
      const action = matchVoiceCommand(finalTranscript);
      if (action) {
        showToast(`${t.chat.voiceCommandExecuted}: "${finalTranscript}"`);
        if (action === 'new_chat') {
          handleNewChat();
        } else if (action === 'read_last') {
          const lastAssistant = [...(activeChat?.messages || [])]
            .reverse()
            .find((m) => m.role === 'assistant' && m.content);
          if (lastAssistant) speakText(lastAssistant.content, lastAssistant.id);
        } else if (action === 'stop_reading') {
          stopSpeaking();
        } else if (action === 'export_chat') {
          if (activeChat) setExportOpen(true);
        } else if (action === 'dark_mode') {
          setSettings((prev) => ({ ...prev, ui: { ...prev.ui, theme: 'dark' } }));
        } else if (action === 'light_mode') {
          setSettings((prev) => ({ ...prev, ui: { ...prev.ui, theme: 'light' } }));
        } else if (action === 'open_extensions') {
          setActiveTab('extensions');
        }
        return;
      }

      if (settings.voice.handsFreeAutoSend) {
        sendMessage(finalTranscript);
      } else {
        setInput((prev) => (prev ? `${prev} ${finalTranscript}` : finalTranscript));
        textareaRef.current?.focus();
      }
    },
    [
      activeChat,
      handleNewChat,
      sendMessage,
      settings.voice.handsFreeAutoSend,
      showToast,
      speakText,
      stopSpeaking,
      t.chat.voiceCommandExecuted,
    ]
  );

  const toggleVoiceListening = useCallback(() => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      setInterimTranscript('');
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const RecognitionCtor = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!RecognitionCtor) {
      showToast(t.chat.micUnsupported);
      return;
    }

    const recognition = new RecognitionCtor();
    recognition.lang = SPEECH_LOCALES[settings.language];
    recognition.interimResults = true;
    recognition.continuous = false;

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      let interim = '';
      let finalChunk = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        if (res.isFinal) {
          finalChunk += res[0].transcript;
        } else {
          interim += res[0].transcript;
        }
      }
      setInterimTranscript(interim);
      if (finalChunk.trim()) {
        setInterimTranscript('');
        handleVoiceTranscript(finalChunk.trim());
      }
    };

    recognition.onerror = () => {
      setIsListening(false);
      setInterimTranscript('');
    };

    recognition.onend = () => {
      setIsListening(false);
      setInterimTranscript('');
    };

    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  }, [handleVoiceTranscript, isListening, settings.language, showToast, t.chat.micUnsupported]);

  const slashSuggestions = useMemo(() => {
    if (!input.startsWith('/') || input.includes(' ')) return [];
    const query = input.toLowerCase();
    const list: Array<{ trigger: string; name: string; example: string }> = [];

    const has = (id: BuiltInExtensionState['id']) =>
      builtInExts.some((b) => b.id === id && b.enabled);

    if (has('calculator')) {
      list.push({
        trigger: '/calc',
        name: t.extensions.builtin.calculator.name,
        example: '/calc ',
      });
    }
    if (has('notes')) {
      list.push({
        trigger: '/note',
        name: t.extensions.builtin.notes.name,
        example: '/note ',
      });
      list.push({
        trigger: '/notes',
        name: t.extensions.notesTab,
        example: '/notes',
      });
    }
    if (has('web_reader')) {
      list.push({
        trigger: '/fetch',
        name: t.extensions.builtin.web_reader.name,
        example: '/fetch https://',
      });
    }
    if (has('formatter')) {
      list.push({
        trigger: '/format',
        name: t.extensions.builtin.formatter.name,
        example: '/format ',
      });
    }
    if (has('templates')) {
      templates.forEach((tpl) =>
        list.push({
          trigger: tpl.trigger,
          name: tpl.name,
          example: `${tpl.trigger} `,
        })
      );
    }
    customExts
      .filter((c) => c.enabled)
      .forEach((c) =>
        list.push({
          trigger: c.trigger,
          name: c.name,
          example: `${c.trigger} `,
        })
      );

    return list.filter((item) => item.trigger.startsWith(query));
  }, [builtInExts, customExts, input, t.extensions, templates]);

  const handleImportBackup = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as {
        conversations?: Conversation[];
        notes?: QuickNote[];
        customExtensions?: CustomExtension[];
      };
      if (!Array.isArray(parsed.conversations)) {
        showToast(t.settings.data.importError);
        return;
      }
      setConversations((prev) => {
        const existingIds = new Set(prev.map((c) => c.id));
        const merged = [...prev];
        for (const item of parsed.conversations!) {
          if (item.id && !existingIds.has(item.id)) {
            merged.push(item);
          }
        }
        return merged.sort((a, b) => b.updatedAt - a.updatedAt);
      });
      if (Array.isArray(parsed.notes)) {
        setNotes((prev) => {
          const ids = new Set(prev.map((n) => n.id));
          return [...prev, ...parsed.notes!.filter((n) => !ids.has(n.id))];
        });
      }
      if (Array.isArray(parsed.customExtensions)) {
        setCustomExts((prev) => {
          const ids = new Set(prev.map((e) => e.id));
          return [...prev, ...parsed.customExtensions!.filter((e) => !ids.has(e.id))];
        });
      }
      showToast(t.settings.data.importSuccess);
    } catch {
      showToast(t.settings.data.importError);
    }
  };

  const handleRegenerate = async () => {
    if (!activeChat || isStreaming) return;
    const lastUserIdx = [...activeChat.messages]
      .reverse()
      .findIndex((m) => m.role === 'user');
    if (lastUserIdx === -1) return;
    const actualUserIdx = activeChat.messages.length - 1 - lastUserIdx;
    const lastUserMsg = activeChat.messages[actualUserIdx];
    const trimmedMessages = activeChat.messages.slice(0, actualUserIdx);

    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeChat.id ? { ...c, messages: trimmedMessages } : c
      )
    );
    await sendMessage(lastUserMsg.content);
  };

  const handleDeleteMessage = (messageId: string) => {
    if (!activeChat || isStreaming) return;
    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeChat.id
          ? { ...c, messages: c.messages.filter((m) => m.id !== messageId) }
          : c
      )
    );
  };

  const handleEditToInput = (content: string) => {
    setInput(content);
    textareaRef.current?.focus();
  };

  const handleCopyMessage = async (id: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Ignore
    }
  };

  const densityGap =
    settings.ui.density === 'compact'
      ? 'space-y-3'
      : settings.ui.density === 'spacious'
      ? 'space-y-7'
      : 'space-y-5';

  const fontSizeClass =
    settings.ui.fontScale === 'sm'
      ? 'text-[14px]'
      : settings.ui.fontScale === 'lg'
      ? 'text-[16.5px]'
      : 'text-[15px]';

  const isDarkResolved =
    settings.ui.theme === 'dark' ||
    (settings.ui.theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const quickExtensions = [
    {
      id: 'calculator' as const,
      cmd: '/calc ',
      label: t.extensions.builtin.calculator.name.split(' ')[0],
      trigger: '/calc',
      icon: Calculator,
      color: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      id: 'notes' as const,
      cmd: '/note ',
      label: t.extensions.notesTab.split(' ')[0],
      trigger: '/note',
      icon: StickyNote,
      color: 'text-amber-600 dark:text-amber-400',
    },
    {
      id: 'web_reader' as const,
      cmd: '/fetch https://',
      label: 'Web',
      trigger: '/fetch',
      icon: Globe,
      color: 'text-blue-600 dark:text-blue-400',
    },
    {
      id: 'formatter' as const,
      cmd: '/format ',
      label: 'JSON',
      trigger: '/format',
      icon: Braces,
      color: 'text-rose-600 dark:text-rose-400',
    },
  ].filter((q) => builtInExts.some((b) => b.id === q.id && b.enabled));

  const engineCards: Array<{
    kind: ProviderKind;
    title: string;
    model: string;
    icon: React.ComponentType<{ className?: string }>;
    tileClass: string;
    activeRing: string;
  }> = [
    {
      kind: 'cloud',
      title: 'Cloud API',
      model: settings.provider.cloudModel,
      icon: Cloud,
      tileClass: 'bg-blue-100/80 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400',
      activeRing: 'border-blue-500 dark:border-blue-500 bg-blue-50/50 dark:bg-blue-950/30',
    },
    {
      kind: 'ollama',
      title: 'Ollama',
      model: settings.provider.ollamaModel || 'llama3.2',
      icon: Cpu,
      tileClass: 'bg-emerald-100/80 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400',
      activeRing: 'border-emerald-500 dark:border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30',
    },
    {
      kind: 'hermes',
      title: 'Hermes',
      model: settings.provider.hermesModel || 'Hermes-3',
      icon: Webhook,
      tileClass: 'bg-amber-100/80 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400',
      activeRing: 'border-amber-500 dark:border-amber-500 bg-amber-50/50 dark:bg-amber-950/30',
    },
    {
      kind: 'external',
      title: settings.provider.externalName || 'External API',
      model: settings.provider.externalModel || 'gpt-4o-mini',
      icon: Globe,
      tileClass: 'bg-rose-100/80 dark:bg-rose-950/70 text-rose-600 dark:text-rose-400',
      activeRing: 'border-rose-500 dark:border-rose-500 bg-rose-50/50 dark:bg-rose-950/30',
    },
  ];

  const capabilityTiles = [
    {
      icon: Mic,
      title: t.settings.tabs.voice,
      desc: t.settings.voice.autoRead,
      tile: 'bg-rose-100/80 dark:bg-rose-950/70 text-rose-600 dark:text-rose-400',
      onClick: () => toggleVoiceListening(),
    },
    {
      icon: Puzzle,
      title: t.nav.extensions,
      desc: `${builtInExts.filter((b) => b.enabled).length + customExts.filter((c) => c.enabled).length} ${t.extensions.enabled.toLowerCase()}`,
      tile: 'bg-amber-100/80 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400',
      onClick: () => setActiveTab('extensions'),
    },
    {
      icon: Database,
      title: t.settings.tabs.data,
      desc: `${conversations.length} chats · ${notes.length} notes`,
      tile: 'bg-emerald-100/80 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400',
      onClick: () => setActiveTab('settings'),
    },
    {
      icon: FileOutput,
      title: t.header.exportChat,
      desc: 'MD · JSON · TXT · HTML',
      tile: 'bg-indigo-100/80 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400',
      onClick: () => exportAllBackup(conversations, notes, customExts),
    },
  ];

  return (
    <div className="h-[100dvh] w-full overflow-hidden flex bg-[#f3f6fb] dark:bg-[#080d18] text-slate-900 dark:text-slate-100">
      <Sidebar
        conversations={conversations}
        activeChatId={activeChatId}
        activeTab={activeTab}
        assistantName={settings.ui.assistantName}
        isOpenMobile={sidebarOpenMobile}
        isCollapsedDesktop={sidebarCollapsedDesktop}
        t={t}
        onSelectChat={(id) => {
          stopSpeaking();
          setActiveChatId(id);
        }}
        onNewChat={handleNewChat}
        onDeleteChat={(id) => {
          setConversations((prev) => prev.filter((c) => c.id !== id));
          if (activeChatId === id) setActiveChatId(null);
        }}
        onTogglePin={(id) =>
          setConversations((prev) =>
            prev.map((c) => (c.id === id ? { ...c, pinned: !c.pinned } : c))
          )
        }
        onRenameChat={(id, title) =>
          setConversations((prev) =>
            prev.map((c) => (c.id === id ? { ...c, title } : c))
          )
        }
        onClearAll={() => {
          setConversations([]);
          setActiveChatId(null);
        }}
        onExportAll={() => exportAllBackup(conversations, notes, customExts)}
        onImportBackup={handleImportBackup}
        onChangeTab={setActiveTab}
        onCloseMobile={() => setSidebarOpenMobile(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full relative">
        {/* Top Workspace Header */}
        <header className="h-14 px-3 sm:px-5 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md flex items-center justify-between gap-3 shrink-0 relative z-30">
          <div className="flex items-center gap-2.5 min-w-0">
            {/* Mobile drawer button */}
            <button
              type="button"
              onClick={() => setSidebarOpenMobile(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label={t.header.openSidebar}
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Desktop sidebar collapse toggle */}
            <button
              type="button"
              onClick={() => setSidebarCollapsedDesktop((prev) => !prev)}
              className="hidden lg:inline-flex p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Toggle sidebar"
            >
              {sidebarCollapsedDesktop ? (
                <PanelLeft className="w-4.5 h-4.5" />
              ) : (
                <PanelLeftClose className="w-4.5 h-4.5" />
              )}
            </button>

            {/* Top Segmented Mode Navigation for instant switching */}
            <nav className="hidden md:inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
              {(
                [
                  { id: 'chat', label: t.nav.chat, icon: MessageSquare, color: 'text-blue-600 dark:text-blue-400' },
                  { id: 'extensions', label: t.nav.extensions, icon: Puzzle, color: 'text-amber-600 dark:text-amber-400' },
                  { id: 'settings', label: t.nav.settings, icon: Settings, color: 'text-emerald-600 dark:text-emerald-400' },
                ] as const
              ).map((tab) => {
                const IconNav = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    <IconNav className={`w-3.5 h-3.5 ${active ? 'accent-text' : tab.color}`} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>

            <span className="md:hidden text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
              {activeTab === 'extensions'
                ? t.nav.extensions
                : activeTab === 'settings'
                ? t.nav.settings
                : activeChat?.title || t.sidebar.newChat}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <select
              aria-label={t.providers.label}
              value={settings.provider.kind}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  provider: { ...prev.provider, kind: e.target.value as ProviderKind },
                }))
              }
              className="max-w-[105px] sm:max-w-none truncate px-2 sm:px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="cloud">{t.providers.cloud}</option>
              <option value="ollama">Ollama</option>
              <option value="hermes">Hermes</option>
              <option value="external">{settings.provider.externalName || 'External API'}</option>
            </select>

            <div className="hidden sm:inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
              <Globe className="w-3.5 h-3.5 accent-text" />
              <select
                aria-label={t.settings.persona.language}
                value={settings.language}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    language: e.target.value as LanguageCode,
                  }))
                }
                className="text-xs font-medium bg-transparent text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer"
              >
                {(Object.keys(LANGUAGE_LABELS) as LanguageCode[]).map((code) => (
                  <option key={code} value={code} className="dark:bg-slate-900">
                    {code.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setQuickThemeOpen((prev) => !prev)}
                title={t.settings.tabs.appearance}
                className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                  quickThemeOpen
                    ? 'accent-border accent-soft accent-text'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Palette className="w-4 h-4" />
              </button>

              {quickThemeOpen && (
                <div className="absolute right-0 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl p-3.5 space-y-3.5 z-40">
                  <div className="sm:hidden">
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                      {t.settings.persona.language}
                    </div>
                    <select
                      value={settings.language}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          language: e.target.value as LanguageCode,
                        }))
                      }
                      className="w-full px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none"
                    >
                      {(Object.keys(LANGUAGE_LABELS) as LanguageCode[]).map((code) => (
                        <option key={code} value={code}>
                          {LANGUAGE_LABELS[code]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-2">
                      {t.settings.appearance.accent}
                    </div>
                    <div className="grid grid-cols-6 gap-1.5">
                      {ACCENT_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          title={opt.label}
                          onClick={() =>
                            setSettings((prev) => ({
                              ...prev,
                              ui: { ...prev.ui, accent: opt.id },
                            }))
                          }
                          className={`w-7 h-7 rounded-lg flex items-center justify-center transition-transform cursor-pointer ${
                            settings.ui.accent === opt.id
                              ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-slate-900 scale-105'
                              : 'hover:scale-105'
                          }`}
                          style={{ backgroundColor: opt.hex }}
                        >
                          {settings.ui.accent === opt.id && (
                            <Check className="w-3.5 h-3.5 text-white" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                      {t.settings.appearance.fontScale}
                    </div>
                    <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-950">
                      {(
                        [
                          { id: 'sm', label: 'A-' },
                          { id: 'md', label: 'A' },
                          { id: 'lg', label: 'A+' },
                        ] as const
                      ).map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() =>
                            setSettings((prev) => ({
                              ...prev,
                              ui: { ...prev.ui, fontScale: f.id as FontScale },
                            }))
                          }
                          className={`py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                            settings.ui.fontScale === f.id
                              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                if (settings.voice.autoReadResponses) stopSpeaking();
                setSettings((prev) => ({
                  ...prev,
                  voice: {
                    ...prev.voice,
                    autoReadResponses: !prev.voice.autoReadResponses,
                  },
                }));
              }}
              title={
                settings.voice.autoReadResponses
                  ? t.header.autoReadOn
                  : t.header.autoReadOff
              }
              className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                settings.voice.autoReadResponses
                  ? 'accent-border accent-soft accent-text'
                  : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {settings.voice.autoReadResponses ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                setSettings((prev) => ({
                  ...prev,
                  ui: { ...prev.ui, theme: isDarkResolved ? 'light' : 'dark' },
                }))
              }
              title={t.header.themeToggle}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {isDarkResolved ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
            </button>

            {activeTab === 'chat' && activeChat && activeChat.messages.length > 0 && (
              <button
                type="button"
                onClick={() => setExportOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium accent-bg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.header.exportChat}</span>
              </button>
            )}
          </div>
        </header>

        {toastNotice && (
          <div className="px-4 py-2 text-xs text-center border-b border-slate-200 dark:border-slate-800 accent-soft accent-text font-medium">
            {toastNotice}
          </div>
        )}

        {activeTab === 'extensions' ? (
          <ExtensionsView
            t={t}
            builtIn={builtInExts}
            custom={customExts}
            notes={notes}
            templates={templates}
            onToggleBuiltIn={(id) =>
              setBuiltInExts((prev) =>
                prev.map((e) => (e.id === id ? { ...e, enabled: !e.enabled } : e))
              )
            }
            onAddCustom={(ext) =>
              setCustomExts((prev) => [{ ...ext, id: `ext-${Date.now()}` }, ...prev])
            }
            onToggleCustom={(id) =>
              setCustomExts((prev) =>
                prev.map((e) => (e.id === id ? { ...e, enabled: !e.enabled } : e))
              )
            }
            onDeleteCustom={(id) =>
              setCustomExts((prev) => prev.filter((e) => e.id !== id))
            }
            onAddNote={(title, content) =>
              setNotes((prev) => [
                { id: `note-${Date.now()}`, title, content, createdAt: Date.now() },
                ...prev,
              ])
            }
            onDeleteNote={(id) => setNotes((prev) => prev.filter((n) => n.id !== id))}
            onAddTemplate={(tpl) =>
              setTemplates((prev) => [{ ...tpl, id: `tpl-${Date.now()}` }, ...prev])
            }
            onDeleteTemplate={(id) =>
              setTemplates((prev) => prev.filter((item) => item.id !== id))
            }
            onTryCommandInChat={(cmd) => {
              setInput(cmd);
              setActiveTab('chat');
              setTimeout(() => textareaRef.current?.focus(), 50);
            }}
          />
        ) : activeTab === 'settings' ? (
          <SettingsView
            settings={settings}
            conversationsCount={conversations.length}
            t={t}
            onUpdateSettings={setSettings}
            onExportBackup={() => exportAllBackup(conversations, notes, customExts)}
            onImportBackup={handleImportBackup}
            onResetDefaults={() => setSettings(DEFAULT_SETTINGS)}
            onSpeakSample={(sample) => speakText(sample)}
          />
        ) : (
          /* CHAT VIEW */
          <>
            <div
              ref={chatScrollRef}
              onScroll={handleChatScroll}
              className="flex-1 overflow-y-auto px-3 sm:px-6 relative"
              onClick={() => quickThemeOpen && setQuickThemeOpen(false)}
            >
              <div className="max-w-4xl mx-auto py-4 sm:py-8">
                {!activeChat || activeChat.messages.length === 0 ? (
                  <div className="space-y-4 sm:space-y-6">
                    {/* Compact Visual Command Center (No Large Images) */}
                    <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-7 shadow-xs space-y-5 sm:space-y-6 relative overflow-hidden">
                      <div
                        className="absolute inset-x-0 top-0 h-1.5 accent-gradient"
                        aria-hidden="true"
                      />

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 rounded-2xl accent-gradient flex items-center justify-center shadow-sm shrink-0">
                            <svg
                              viewBox="0 0 24 24"
                              className="w-6 h-6 text-white"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.1"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M12 3L4 8.5v7L12 21l8-5.5v-7L12 3z" />
                              <path d="M12 12l8-3.5M12 12v9M12 12L4 8.5" />
                            </svg>
                          </div>
                          <div>
                            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
                              {t.chat.emptyTitle}
                            </h1>
                            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-1 leading-relaxed max-w-2xl">
                              {t.chat.emptySubtitle}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setActiveTab('settings')}
                          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700 whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer"
                        >
                          <SlidersHorizontal className="w-3.5 h-3.5 accent-text" />
                          <span>{t.nav.settings}</span>
                        </button>
                      </div>

                      {/* 4 Colorful Interactive AI Engine Cards */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        {engineCards.map((eng) => {
                          const selected = settings.provider.kind === eng.kind;
                          const IconEng = eng.icon;
                          return (
                            <button
                              key={eng.kind}
                              type="button"
                              onClick={() =>
                                setSettings((prev) => ({
                                  ...prev,
                                  provider: { ...prev.provider, kind: eng.kind },
                                }))
                              }
                              className={`p-3.5 rounded-xl border text-left transition-all flex items-center gap-3 cursor-pointer ${
                                selected
                                  ? eng.activeRing
                                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 hover:border-slate-300 dark:hover:border-slate-700'
                              }`}
                            >
                              <div
                                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${eng.tileClass}`}
                              >
                                <IconEng className="w-4.5 h-4.5" />
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs font-semibold text-slate-950 dark:text-white truncate">
                                  {eng.title}
                                </div>
                                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                  {eng.model}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Color-Coded Starter Prompt Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {t.chat.starterPrompts.map((starter, idx) => {
                        const style = STARTER_STYLES[idx % STARTER_STYLES.length];
                        const IconComp = style.icon;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => sendMessage(starter.prompt)}
                            className={`group p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900/90 ${style.cardHover} hover:shadow-sm text-left transition-all flex items-start justify-between gap-3 cursor-pointer`}
                          >
                            <div className="flex items-start gap-3.5 min-w-0">
                              <div
                                className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${style.tile}`}
                              >
                                <IconComp className="w-5 h-5" />
                              </div>
                              <div className="min-w-0">
                                <div className="text-sm font-semibold text-slate-950 dark:text-slate-50">
                                  {starter.title}
                                </div>
                                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 font-mono">
                                  {starter.prompt}
                                </div>
                              </div>
                            </div>
                            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 group-hover:text-slate-700 dark:group-hover:text-slate-200 transition-all shrink-0 mt-1" />
                          </button>
                        );
                      })}
                    </div>

                    {/* Visual Capabilities Strip */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                      {capabilityTiles.map((cap, idx) => {
                        const IconCap = cap.icon;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={cap.onClick}
                            className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-slate-900/75 hover:bg-white dark:hover:bg-slate-900 transition-colors flex items-center gap-3 text-left cursor-pointer"
                          >
                            <div
                              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${cap.tile}`}
                            >
                              <IconCap className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                                {cap.title}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate tabular-nums">
                                {cap.desc}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className={`max-w-3xl mx-auto ${densityGap}`}>
                    {activeChat.messages.map((msg, idx) => {
                      const isUser = msg.role === 'user';
                      const isLastAssistant =
                        !isUser && idx === activeChat.messages.length - 1;
                      const isSpeakingThis = speakingMessageId === msg.id;

                      return (
                        <div key={msg.id} className={fontSizeClass}>
                          {isUser ? (
                            <div className="flex justify-end group">
                              <div className="max-w-[92%] sm:max-w-[85%] space-y-1.5 min-w-0">
                                <div className="rounded-2xl px-3.5 sm:px-4 py-3 sm:py-3.5 border accent-border accent-wash text-slate-900 dark:text-slate-100 flex items-start gap-2.5 sm:gap-3">
                                  <div className="w-6 h-6 rounded-lg accent-gradient flex items-center justify-center shrink-0 mt-0.5">
                                    <User className="w-3.5 h-3.5 text-white" />
                                  </div>
                                  <div className="whitespace-pre-wrap break-words leading-relaxed min-w-0">
                                    {msg.content}
                                  </div>
                                </div>
                                <div className="flex items-center justify-end gap-2.5 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:focus-within:opacity-100 transition-opacity text-[11px] text-slate-500 dark:text-slate-400 px-1">
                                  <button
                                    type="button"
                                    onClick={() => handleEditToInput(msg.content)}
                                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
                                  >
                                    <Pencil className="w-3 h-3" />
                                    <span>{t.sidebar.renameChat}</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleCopyMessage(msg.id, msg.content)}
                                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
                                  >
                                    <Copy className="w-3 h-3" />
                                    <span>{t.chat.copy}</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteMessage(msg.id)}
                                    className="inline-flex items-center gap-1 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <article className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900/95 p-4 sm:p-6 shadow-xs space-y-3.5 relative overflow-hidden min-w-0">
                              {msg.extensionTag && (
                                <div
                                  className="absolute inset-x-0 top-0 h-1 accent-gradient"
                                  aria-hidden="true"
                                />
                              )}

                              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 pb-2.5 border-b border-slate-100 dark:border-slate-800/80">
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
                                  <div className="w-6 h-6 rounded-lg accent-gradient flex items-center justify-center shrink-0">
                                    <svg
                                      viewBox="0 0 24 24"
                                      className="w-3.5 h-3.5 text-white"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2.2"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    >
                                      <path d="M12 3L4 8.5v7L12 21l8-5.5v-7L12 3z" />
                                    </svg>
                                  </div>
                                  <span className="font-semibold text-slate-950 dark:text-white">
                                    {settings.ui.assistantName || t.appName}
                                  </span>
                                  {settings.ui.showTimestamps && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="tabular-nums">
                                        {new Date(msg.createdAt).toLocaleTimeString([], {
                                          hour: '2-digit',
                                          minute: '2-digit',
                                        })}
                                      </span>
                                    </>
                                  )}
                                  {msg.modelLabel && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="font-mono truncate">
                                        {msg.providerLabel ? `${msg.providerLabel} / ` : ''}
                                        {msg.modelLabel}
                                      </span>
                                    </>
                                  )}
                                  {msg.extensionTag && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="accent-text font-medium">
                                        {msg.extensionTag}
                                      </span>
                                    </>
                                  )}
                                  {settings.ui.showTimestamps && msg.latencyMs !== undefined && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="font-mono tabular-nums">
                                        {msg.latencyMs} {t.chat.latencyUnit}
                                      </span>
                                    </>
                                  )}
                                </div>
                              </div>

                              {msg.error ? (
                                <div className="flex items-start justify-between gap-3 p-3.5 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 text-sm">
                                  <div className="flex items-start gap-2.5 min-w-0">
                                    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                                    <span>{msg.content}</span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => setActiveTab('settings')}
                                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-800 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
                                  >
                                    {t.nav.settings}
                                  </button>
                                </div>
                              ) : msg.content ? (
                                <MarkdownContent
                                  content={msg.content}
                                  copyLabel={t.chat.copy}
                                  copiedLabel={t.chat.copied}
                                />
                              ) : (
                                <div className="text-sm text-slate-500 dark:text-slate-400 italic">
                                  {t.chat.thinking}
                                </div>
                              )}

                              {msg.content && !msg.error && (
                                <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        isSpeakingThis
                                          ? stopSpeaking()
                                          : speakText(msg.content, msg.id)
                                      }
                                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                                        isSpeakingThis
                                          ? 'accent-border accent-soft accent-text font-medium'
                                          : 'border-transparent hover:border-slate-200 dark:hover:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-200'
                                      }`}
                                    >
                                      {isSpeakingThis ? (
                                        <span className="inline-flex items-end gap-0.5 h-3 mr-0.5">
                                          <span className="w-0.5 h-3 bg-current eq-bar-1 rounded-full" />
                                          <span className="w-0.5 h-3 bg-current eq-bar-2 rounded-full" />
                                          <span className="w-0.5 h-3 bg-current eq-bar-3 rounded-full" />
                                        </span>
                                      ) : (
                                        <Volume2 className="w-3.5 h-3.5" />
                                      )}
                                      <span>
                                        {isSpeakingThis
                                          ? t.chat.stopSpeaking
                                          : t.chat.speakMessage}
                                      </span>
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => handleCopyMessage(msg.id, msg.content)}
                                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-200 transition-colors cursor-pointer"
                                    >
                                      {copiedId === msg.id ? (
                                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                                      ) : (
                                        <Copy className="w-3.5 h-3.5" />
                                      )}
                                      <span>
                                        {copiedId === msg.id ? t.chat.copied : t.chat.copy}
                                      </span>
                                    </button>

                                    {isLastAssistant && !isStreaming && (
                                      <button
                                        type="button"
                                        onClick={handleRegenerate}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-200 transition-colors cursor-pointer"
                                      >
                                        <RefreshCw className="w-3.5 h-3.5" />
                                        <span>{t.chat.regenerate}</span>
                                      </button>
                                    )}
                                  </div>

                                  {!isStreaming && (
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteMessage(msg.id)}
                                      className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
                                      title={t.sidebar.deleteChat}
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>
                              )}
                            </article>
                          )}
                        </div>
                      );
                    })}
                    <div ref={messagesEndRef} />
                  </div>
                )}
              </div>

              {showScrollBottom && activeChat && activeChat.messages.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="sticky bottom-4 float-right p-2.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-md hover:shadow-lg text-slate-700 dark:text-slate-200 transition-all cursor-pointer"
                  aria-label="Scroll to bottom"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Elevated Composer */}
            <div className="px-3 sm:px-6 pb-3 sm:pb-4 pt-2 border-t border-slate-200/80 dark:border-slate-800/80 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md shrink-0">
              <div className="max-w-3xl mx-auto relative">
                {slashSuggestions.length > 0 && (
                  <div className="absolute bottom-full left-0 right-0 mb-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg overflow-hidden z-20">
                    <div className="px-3.5 py-2 text-[11px] font-medium text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800">
                      {t.chat.slashHint}
                    </div>
                    <div className="max-h-52 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/70">
                      {slashSuggestions.map((item) => (
                        <button
                          key={item.trigger}
                          type="button"
                          onClick={() => {
                            setInput(item.example);
                            textareaRef.current?.focus();
                          }}
                          className="w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          <span className="font-mono text-xs font-semibold accent-text">
                            {item.trigger}
                          </span>
                          <span className="text-xs text-slate-600 dark:text-slate-400 truncate">
                            {item.name}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {isListening && (
                  <div className="mb-2 px-3.5 py-2 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 flex items-center gap-3 text-xs text-rose-700 dark:text-rose-300">
                    <span className="inline-flex items-end gap-0.5 h-3.5 shrink-0">
                      <span className="w-0.5 h-3.5 bg-rose-500 eq-bar-1 rounded-full" />
                      <span className="w-0.5 h-3.5 bg-rose-500 eq-bar-2 rounded-full" />
                      <span className="w-0.5 h-3.5 bg-rose-500 eq-bar-3 rounded-full" />
                    </span>
                    <span className="truncate">
                      {interimTranscript || t.chat.listeningPlaceholder}
                    </span>
                  </div>
                )}

                {quickExtensions.length > 0 && (
                  <div className="flex items-center gap-1.5 pb-2 overflow-x-auto">
                    {quickExtensions.map((q) => {
                      const IconQ = q.icon;
                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => {
                            setInput(q.cmd);
                            textareaRef.current?.focus();
                          }}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <IconQ className={`w-3.5 h-3.5 ${q.color}`} />
                          <span className="font-medium">{q.label}</span>
                          <span className="hidden sm:inline font-mono text-[11px] text-slate-400">
                            {q.trigger}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="rounded-2xl border border-slate-300/90 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xs focus-within:border-slate-500 dark:focus-within:border-slate-500 transition-colors p-2 sm:p-2.5">
                  <textarea
                    ref={textareaRef}
                    rows={2}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (
                        settings.ui.sendOnEnter &&
                        e.key === 'Enter' &&
                        !e.shiftKey
                      ) {
                        e.preventDefault();
                        sendMessage(input);
                      }
                    }}
                    placeholder={
                      isListening
                        ? t.chat.listeningPlaceholder
                        : t.chat.inputPlaceholder
                    }
                    className="w-full resize-none bg-transparent px-2 py-1 text-base sm:text-[14.5px] leading-relaxed text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none max-h-44"
                  />

                  <div className="flex items-center justify-between gap-2 pt-2 px-1">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={toggleVoiceListening}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isListening
                            ? 'bg-rose-600 text-white hover:bg-rose-700'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        {isListening ? (
                          <MicOff className="w-3.5 h-3.5" />
                        ) : (
                          <Mic className="w-3.5 h-3.5 accent-text" />
                        )}
                        <span>
                          {isListening ? t.chat.stopListening : t.chat.listen}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setSettings((prev) => ({
                            ...prev,
                            voice: {
                              ...prev.voice,
                              handsFreeAutoSend: !prev.voice.handsFreeAutoSend,
                            },
                          }))
                        }
                        className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          settings.voice.handsFreeAutoSend
                            ? 'accent-soft accent-text font-medium'
                            : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <span>{t.chat.handsFreeLabel}</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {isStreaming ? (
                        <button
                          type="button"
                          onClick={() => abortControllerRef.current?.abort()}
                          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Square className="w-3.5 h-3.5 fill-current" />
                          <span>{t.chat.stop}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={!input.trim()}
                          onClick={() => sendMessage(input)}
                          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-semibold accent-gradient disabled:opacity-40 transition-opacity whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>{t.chat.send}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {exportOpen && (
        <ExportModal
          conversation={activeChat}
          assistantName={settings.ui.assistantName || t.appName}
          t={t}
          onClose={() => setExportOpen(false)}
        />
      )}
    </div>
  );
}
