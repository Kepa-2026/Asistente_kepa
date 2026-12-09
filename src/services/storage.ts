import type {
  AppSettings,
  BuiltInExtensionState,
  Conversation,
  CustomExtension,
  PromptTemplate,
  QuickNote,
} from '../types';

const KEYS = {
  CONVERSATIONS: 'vektor_conversations_v1',
  ACTIVE_CHAT_ID: 'vektor_active_chat_v1',
  SETTINGS: 'vektor_settings_v1',
  BUILTIN_EXTS: 'vektor_builtin_exts_v1',
  CUSTOM_EXTS: 'vektor_custom_exts_v1',
  NOTES: 'vektor_notes_v1',
  TEMPLATES: 'vektor_templates_v1',
};

export const DEFAULT_SETTINGS: AppSettings = {
  language: 'es',
  provider: {
    kind: 'cloud',
    cloudModel: 'gemini-4-hydrogen',
    ollamaBaseUrl: 'http://localhost:11434',
    ollamaModel: 'llama3.2',
    hermesMode: 'openai',
    hermesBaseUrl: 'http://localhost:8000/v1',
    hermesModel: 'Hermes-3-Llama-3.1-8B',
    hermesApiKey: '',
    externalName: 'OpenAI-Compatible API',
    externalBaseUrl: 'https://api.openai.com/v1',
    externalModel: 'gpt-4o-mini',
    externalApiKey: '',
    useServerProxy: false,
    temperature: 0.7,
    maxTokens: 2048,
  },
  voice: {
    autoReadResponses: false,
    handsFreeAutoSend: false,
    voiceURI: '',
    rate: 1.0,
    pitch: 1.0,
  },
  ui: {
    assistantName: 'Vektor',
    systemPrompt:
      'You are a clear, precise, and helpful virtual assistant. Provide structured, accurate answers and concise code examples when appropriate.',
    replyInUiLanguage: true,
    theme: 'light',
    accent: 'cobalt',
    density: 'comfortable',
    fontScale: 'md',
    sendOnEnter: true,
    showTimestamps: true,
    showTokenEstimate: true,
  },
};

export const DEFAULT_BUILTIN_EXTENSIONS: BuiltInExtensionState[] = [
  { id: 'calculator', enabled: true },
  { id: 'notes', enabled: true },
  { id: 'web_reader', enabled: true },
  { id: 'formatter', enabled: true },
  { id: 'templates', enabled: true },
];

export const DEFAULT_TEMPLATES: PromptTemplate[] = [
  {
    id: 'tpl-review',
    name: 'Code Review',
    trigger: '/review',
    prompt:
      'Review the following code for bugs, security risks, edge cases, and readability improvements:\n\n{{input}}',
  },
  {
    id: 'tpl-summary',
    name: 'Executive Summary',
    trigger: '/summary',
    prompt:
      'Summarize the following content into 3 concise bullet points and 1 actionable takeaway:\n\n{{input}}',
  },
];

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error('Failed saving to localStorage:', err);
  }
}

export function loadSettings(): AppSettings {
  const stored = safeRead<Partial<AppSettings>>(KEYS.SETTINGS, {});
  return {
    language: stored.language || DEFAULT_SETTINGS.language,
    provider: { ...DEFAULT_SETTINGS.provider, ...(stored.provider || {}) },
    voice: { ...DEFAULT_SETTINGS.voice, ...(stored.voice || {}) },
    ui: { ...DEFAULT_SETTINGS.ui, ...(stored.ui || {}) },
  };
}

export function saveSettings(settings: AppSettings): void {
  safeWrite(KEYS.SETTINGS, settings);
}

export function loadConversations(): Conversation[] {
  return safeRead<Conversation[]>(KEYS.CONVERSATIONS, []);
}

export function saveConversations(conversations: Conversation[]): void {
  safeWrite(KEYS.CONVERSATIONS, conversations);
}

export function loadActiveChatId(): string | null {
  try {
    return localStorage.getItem(KEYS.ACTIVE_CHAT_ID);
  } catch {
    return null;
  }
}

export function saveActiveChatId(id: string | null): void {
  try {
    if (id) localStorage.setItem(KEYS.ACTIVE_CHAT_ID, id);
    else localStorage.removeItem(KEYS.ACTIVE_CHAT_ID);
  } catch {
    // Ignore
  }
}

export function loadBuiltInExtensions(): BuiltInExtensionState[] {
  const stored = safeRead<BuiltInExtensionState[]>(KEYS.BUILTIN_EXTS, []);
  if (!Array.isArray(stored) || stored.length === 0) return DEFAULT_BUILTIN_EXTENSIONS;
  return DEFAULT_BUILTIN_EXTENSIONS.map((def) => {
    const found = stored.find((s) => s.id === def.id);
    return found ? { ...def, enabled: Boolean(found.enabled) } : def;
  });
}

export function saveBuiltInExtensions(exts: BuiltInExtensionState[]): void {
  safeWrite(KEYS.BUILTIN_EXTS, exts);
}

export function loadCustomExtensions(): CustomExtension[] {
  return safeRead<CustomExtension[]>(KEYS.CUSTOM_EXTS, []);
}

export function saveCustomExtensions(exts: CustomExtension[]): void {
  safeWrite(KEYS.CUSTOM_EXTS, exts);
}

export function loadNotes(): QuickNote[] {
  return safeRead<QuickNote[]>(KEYS.NOTES, []);
}

export function saveNotes(notes: QuickNote[]): void {
  safeWrite(KEYS.NOTES, notes);
}

export function loadTemplates(): PromptTemplate[] {
  const stored = safeRead<PromptTemplate[]>(KEYS.TEMPLATES, []);
  return Array.isArray(stored) && stored.length > 0 ? stored : DEFAULT_TEMPLATES;
}

export function saveTemplates(templates: PromptTemplate[]): void {
  safeWrite(KEYS.TEMPLATES, templates);
}

// Export utilities
function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'chat'
  );
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function exportConversation(
  chat: Conversation,
  format: 'md' | 'json' | 'txt' | 'html',
  assistantName = 'Vektor'
) {
  const baseName = `${slugify(chat.title)}-${new Date(chat.updatedAt).toISOString().slice(0, 10)}`;

  if (format === 'json') {
    triggerDownload(`${baseName}.json`, JSON.stringify(chat, null, 2), 'application/json;charset=utf-8');
    return;
  }

  if (format === 'md') {
    const lines = [
      `# ${chat.title}`,
      ``,
      `Exported: ${new Date().toLocaleString()}`,
      ``,
      `---`,
      ``,
    ];
    for (const msg of chat.messages) {
      const author = msg.role === 'user' ? 'User' : assistantName;
      const meta = [new Date(msg.createdAt).toLocaleTimeString(), msg.modelLabel].filter(Boolean).join(' · ');
      lines.push(`### ${author} (${meta})`);
      lines.push('');
      lines.push(msg.content);
      lines.push('');
    }
    triggerDownload(`${baseName}.md`, lines.join('\n'), 'text/markdown;charset=utf-8');
    return;
  }

  if (format === 'txt') {
    const lines = [`${chat.title}`, `=${'='.repeat(chat.title.length)}`, ''];
    for (const msg of chat.messages) {
      const author = msg.role === 'user' ? 'User' : assistantName;
      lines.push(`[${new Date(msg.createdAt).toLocaleString()}] ${author}:`);
      lines.push(msg.content);
      lines.push('');
    }
    triggerDownload(`${baseName}.txt`, lines.join('\n'), 'text/plain;charset=utf-8');
    return;
  }

  if (format === 'html') {
    const bodyHtml = chat.messages
      .map((m) => {
        const author = m.role === 'user' ? 'User' : escapeHtml(assistantName);
        const time = new Date(m.createdAt).toLocaleString();
        return `<article class="msg ${m.role}">
          <header><strong>${author}</strong> <span>${escapeHtml(time)}${m.modelLabel ? ' · ' + escapeHtml(m.modelLabel) : ''}</span></header>
          <pre>${escapeHtml(m.content)}</pre>
        </article>`;
      })
      .join('\n');

    const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(chat.title)}</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; max-width: 820px; margin: 40px auto; padding: 0 20px; color: #0f172a; line-height: 1.6; }
  h1 { border-bottom: 1px solid #e2e8f0; padding-bottom: 12px; }
  .msg { margin: 20px 0; padding: 16px; border: 1px solid #e2e8f0; border-radius: 10px; }
  .msg.user { background: #f8fafc; }
  header { font-size: 13px; color: #475569; margin-bottom: 8px; display: flex; justify-content: space-between; }
  pre { white-space: pre-wrap; font-family: inherit; margin: 0; }
</style>
</head>
<body>
  <h1>${escapeHtml(chat.title)}</h1>
  ${bodyHtml}
</body>
</html>`;
    triggerDownload(`${baseName}.html`, html, 'text/html;charset=utf-8');
  }
}

export function exportAllBackup(conversations: Conversation[], notes: QuickNote[], customExtensions: CustomExtension[]) {
  const payload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    conversations,
    notes,
    customExtensions,
  };
  const dateStr = new Date().toISOString().slice(0, 10);
  triggerDownload(`vektor-backup-${dateStr}.json`, JSON.stringify(payload, null, 2), 'application/json;charset=utf-8');
}
