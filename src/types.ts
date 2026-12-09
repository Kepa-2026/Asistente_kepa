export type LanguageCode = 'es' | 'en' | 'fr' | 'de' | 'pt';

export type ProviderKind = 'cloud' | 'ollama' | 'hermes' | 'external';

export type ThemeMode = 'light' | 'dark' | 'system';

export type AccentColor = 'cobalt' | 'teal' | 'amber' | 'rose' | 'iris' | 'graphite';

export type MessageDensity = 'compact' | 'comfortable' | 'spacious';

export type FontScale = 'sm' | 'md' | 'lg';

export interface ProviderConfig {
  kind: ProviderKind;
  // Built-in cloud model
  cloudModel: 'gemini-4-hydrogen' | 'gemini-3.1-flash-lite';
  // Ollama settings
  ollamaBaseUrl: string;
  ollamaModel: string;
  // Hermes settings
  hermesMode: 'openai' | 'ollama';
  hermesBaseUrl: string;
  hermesModel: string;
  hermesApiKey: string;
  // External OpenAI-compatible API settings
  externalName: string;
  externalBaseUrl: string;
  externalModel: string;
  externalApiKey: string;
  // Shared inference settings
  useServerProxy: boolean;
  temperature: number;
  maxTokens: number;
}

export interface VoiceSettings {
  autoReadResponses: boolean;
  handsFreeAutoSend: boolean;
  voiceURI: string;
  rate: number;
  pitch: number;
}

export interface AssistantCustomization {
  assistantName: string;
  systemPrompt: string;
  replyInUiLanguage: boolean;
  theme: ThemeMode;
  accent: AccentColor;
  density: MessageDensity;
  fontScale: FontScale;
  sendOnEnter: boolean;
  showTimestamps: boolean;
  showTokenEstimate: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  createdAt: number;
  providerLabel?: string;
  modelLabel?: string;
  latencyMs?: number;
  extensionTag?: string;
  error?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  pinned?: boolean;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
}

export interface QuickNote {
  id: string;
  title: string;
  content: string;
  createdAt: number;
}

export interface PromptTemplate {
  id: string;
  name: string;
  trigger: string;
  prompt: string;
}

export interface CustomExtension {
  id: string;
  name: string;
  trigger: string;
  description: string;
  mode: 'prompt' | 'webhook';
  promptPrefix: string;
  webhookUrl: string;
  enabled: boolean;
}

export interface BuiltInExtensionState {
  id: 'calculator' | 'notes' | 'web_reader' | 'formatter' | 'templates';
  enabled: boolean;
}

export interface AppSettings {
  language: LanguageCode;
  provider: ProviderConfig;
  voice: VoiceSettings;
  ui: AssistantCustomization;
}
