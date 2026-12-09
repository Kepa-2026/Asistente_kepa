import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Bot,
  CheckCircle2,
  Cpu,
  Database,
  Download,
  Loader2,
  Mic,
  Palette,
  RefreshCw,
  RotateCcw,
  Upload,
  Volume2,
} from 'lucide-react';
import type {
  AccentColor,
  AppSettings,
  FontScale,
  LanguageCode,
  MessageDensity,
  ProviderKind,
  ThemeMode,
} from '../types';
import { LANGUAGE_LABELS, type TranslationDict } from '../i18n/translations';
import { testProviderConnection } from '../services/aiClient';

interface SettingsViewProps {
  settings: AppSettings;
  conversationsCount: number;
  t: TranslationDict;
  onUpdateSettings: (next: AppSettings) => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
  onResetDefaults: () => void;
  onSpeakSample: (text: string) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  conversationsCount,
  t,
  onUpdateSettings,
  onExportBackup,
  onImportBackup,
  onResetDefaults,
  onSpeakSample,
}) => {
  const [activeTab, setActiveTab] = useState<
    'connection' | 'appearance' | 'voice' | 'persona' | 'data'
  >('connection');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    detail: string;
    models?: string[];
  } | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      setVoices(window.speechSynthesis.getVoices());
    };
    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
    };
  }, []);

  const updateProvider = (patch: Partial<AppSettings['provider']>) => {
    setTestResult(null);
    onUpdateSettings({
      ...settings,
      provider: { ...settings.provider, ...patch },
    });
  };

  const updateUi = (patch: Partial<AppSettings['ui']>) => {
    onUpdateSettings({
      ...settings,
      ui: { ...settings.ui, ...patch },
    });
  };

  const updateVoice = (patch: Partial<AppSettings['voice']>) => {
    onUpdateSettings({
      ...settings,
      voice: { ...settings.voice, ...patch },
    });
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);
    const result = await testProviderConnection(settings.provider);
    setTestResult(result);
    setTesting(false);
  };

  const providerCards: Array<{ kind: ProviderKind; title: string; desc: string }> = [
    { kind: 'cloud', title: t.providers.cloud, desc: t.providers.cloudDesc },
    { kind: 'ollama', title: t.providers.ollama, desc: t.providers.ollamaDesc },
    { kind: 'hermes', title: t.providers.hermes, desc: t.providers.hermesDesc },
    { kind: 'external', title: t.providers.external, desc: t.providers.externalDesc },
  ];

  const accentSwatches: Array<{ id: AccentColor; label: string; hex: string }> = [
    { id: 'cobalt', label: 'Cobalt', hex: '#2563eb' },
    { id: 'teal', label: 'Teal', hex: '#0d9488' },
    { id: 'amber', label: 'Amber', hex: '#d97706' },
    { id: 'rose', label: 'Rose', hex: '#e11d48' },
    { id: 'iris', label: 'Iris', hex: '#4f46e5' },
    { id: 'graphite', label: 'Graphite', hex: '#334155' },
  ];

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 sm:py-8">
      <div className="max-w-4xl mx-auto space-y-5 sm:space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {t.settings.title}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 max-w-2xl">
            {t.settings.subtitle}
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-full overflow-x-auto">
          <div className="inline-flex items-center gap-1.5 p-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {(
              [
                { id: 'connection', label: t.settings.tabs.connection, icon: Cpu, color: 'text-blue-600 dark:text-blue-400' },
                { id: 'appearance', label: t.settings.tabs.appearance, icon: Palette, color: 'text-indigo-600 dark:text-indigo-400' },
                { id: 'voice', label: t.settings.tabs.voice, icon: Mic, color: 'text-rose-600 dark:text-rose-400' },
                { id: 'persona', label: t.settings.tabs.persona, icon: Bot, color: 'text-amber-600 dark:text-amber-400' },
                { id: 'data', label: t.settings.tabs.data, icon: Database, color: 'text-emerald-600 dark:text-emerald-400' },
              ] as const
            ).map((tab) => {
              const IconTab = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <IconTab className={`w-3.5 h-3.5 ${tab.color}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* CONNECTION TAB */}
        {activeTab === 'connection' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {providerCards.map((card) => {
                const selected = settings.provider.kind === card.kind;
                return (
                  <button
                    key={card.kind}
                    type="button"
                    onClick={() => updateProvider({ kind: card.kind })}
                    className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                      selected
                        ? 'border-slate-900 dark:border-slate-100 bg-white dark:bg-slate-900'
                        : 'border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/50 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {card.title}
                      </span>
                      {selected && (
                        <CheckCircle2 className="w-4 h-4 accent-text shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                      {card.desc}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
              {settings.provider.kind === 'cloud' && (
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    {t.providers.model}
                  </label>
                  <select
                    value={settings.provider.cloudModel}
                    onChange={(e) =>
                      updateProvider({
                        cloudModel: e.target.value as 'gemini-4-hydrogen' | 'gemini-3.1-flash-lite',
                      })
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none"
                  >
                    <option value="gemini-4-hydrogen">gemini-4-hydrogen</option>
                    <option value="gemini-3.1-flash-lite">gemini-3.1-flash-lite</option>
                  </select>
                </div>
              )}

              {settings.provider.kind === 'ollama' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                        {t.providers.baseUrl}
                      </label>
                      <input
                        type="url"
                        value={settings.provider.ollamaBaseUrl}
                        onChange={(e) => updateProvider({ ollamaBaseUrl: e.target.value })}
                        placeholder="http://localhost:11434"
                        className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                        {t.providers.model}
                      </label>
                      <input
                        type="text"
                        value={settings.provider.ollamaModel}
                        onChange={(e) => updateProvider({ ollamaModel: e.target.value })}
                        placeholder="llama3.2"
                        className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none"
                      />
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.providers.ollamaCorsTip}
                  </p>
                </>
              )}

              {settings.provider.kind === 'hermes' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                        {t.providers.hermesMode}
                      </label>
                      <select
                        value={settings.provider.hermesMode}
                        onChange={(e) =>
                          updateProvider({
                            hermesMode: e.target.value as 'openai' | 'ollama',
                            hermesBaseUrl:
                              e.target.value === 'ollama'
                                ? 'http://localhost:11434'
                                : 'http://localhost:8000/v1',
                            hermesModel:
                              e.target.value === 'ollama'
                                ? 'hermes3'
                                : 'Hermes-3-Llama-3.1-8B',
                          })
                        }
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none"
                      >
                        <option value="openai">{t.providers.hermesModeOpenAI}</option>
                        <option value="ollama">{t.providers.hermesModeOllama}</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                        {t.providers.baseUrl}
                      </label>
                      <input
                        type="url"
                        value={settings.provider.hermesBaseUrl}
                        onChange={(e) => updateProvider({ hermesBaseUrl: e.target.value })}
                        placeholder="http://localhost:8000/v1"
                        className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                        {t.providers.model}
                      </label>
                      <input
                        type="text"
                        value={settings.provider.hermesModel}
                        onChange={(e) => updateProvider({ hermesModel: e.target.value })}
                        placeholder="Hermes-3-Llama-3.1-8B"
                        className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                        {t.providers.apiKeyOptional}
                      </label>
                      <input
                        type="password"
                        value={settings.provider.hermesApiKey}
                        onChange={(e) => updateProvider({ hermesApiKey: e.target.value })}
                        placeholder="sk-..."
                        className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none"
                      />
                    </div>
                  </div>
                </>
              )}

              {settings.provider.kind === 'external' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                        {t.providers.endpointName}
                      </label>
                      <input
                        type="text"
                        value={settings.provider.externalName}
                        onChange={(e) => updateProvider({ externalName: e.target.value })}
                        placeholder="OpenRouter / Groq / LM Studio"
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                        {t.providers.baseUrl}
                      </label>
                      <input
                        type="url"
                        value={settings.provider.externalBaseUrl}
                        onChange={(e) => updateProvider({ externalBaseUrl: e.target.value })}
                        placeholder="https://api.openai.com/v1"
                        className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                        {t.providers.model}
                      </label>
                      <input
                        type="text"
                        value={settings.provider.externalModel}
                        onChange={(e) => updateProvider({ externalModel: e.target.value })}
                        placeholder="gpt-4o-mini"
                        className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                        {t.providers.apiKeyOptional}
                      </label>
                      <input
                        type="password"
                        value={settings.provider.externalApiKey}
                        onChange={(e) => updateProvider({ externalApiKey: e.target.value })}
                        placeholder="sk-..."
                        className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none"
                      />
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.providers.apiKeyHint}
                  </p>
                </>
              )}

              {settings.provider.kind !== 'cloud' && (
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {t.providers.useProxy}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {t.providers.useProxyDesc}
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.provider.useServerProxy}
                      onClick={() =>
                        updateProvider({ useServerProxy: !settings.provider.useServerProxy })
                      }
                      className={`w-11 h-6 rounded-full transition-colors relative shrink-0 cursor-pointer ${
                        settings.provider.useServerProxy
                          ? 'accent-bg'
                          : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                    >
                      <span
                        className={`block w-4 h-4 rounded-full bg-white transition-transform ${
                          settings.provider.useServerProxy ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400 mb-1">
                        <span>{t.providers.temperature}</span>
                        <span className="font-mono tabular-nums">
                          {settings.provider.temperature.toFixed(1)}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={1.5}
                        step={0.1}
                        value={settings.provider.temperature}
                        onChange={(e) =>
                          updateProvider({ temperature: Number(e.target.value) })
                        }
                        className="w-full"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400 mb-1">
                        <span>{t.providers.maxTokens}</span>
                        <span className="font-mono tabular-nums">
                          {settings.provider.maxTokens}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={256}
                        max={8192}
                        step={256}
                        value={settings.provider.maxTokens}
                        onChange={(e) =>
                          updateProvider({ maxTokens: Number(e.target.value) })
                        }
                        className="w-full"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Test connection & discovered models */}
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleTestConnection}
                  disabled={testing}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                >
                  {testing ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="w-3.5 h-3.5" />
                  )}
                  <span>{t.providers.testConnection}</span>
                </button>

                {testResult && (
                  <div
                    className={`flex items-center gap-2 text-xs ${
                      testResult.ok
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {testResult.ok ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0" />
                    )}
                    <span>
                      {testResult.ok ? t.providers.connectionOk : t.providers.connectionFailed}:{' '}
                      {testResult.detail}
                    </span>
                  </div>
                )}
              </div>

              {testResult?.models && testResult.models.length > 0 && (
                <div className="pt-2">
                  <div className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                    {t.providers.detectModels}:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {testResult.models.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => {
                          if (settings.provider.kind === 'ollama') {
                            updateProvider({ ollamaModel: m });
                          } else if (settings.provider.kind === 'hermes') {
                            updateProvider({ hermesModel: m });
                          } else if (settings.provider.kind === 'external') {
                            updateProvider({ externalModel: m });
                          }
                        }}
                        className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-mono text-slate-700 dark:text-slate-300 hover:border-slate-400 cursor-pointer"
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* APPEARANCE TAB */}
        {activeTab === 'appearance' && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-6">
            <div>
              <div className="text-sm font-medium text-slate-900 dark:text-slate-100 mb-2.5">
                {t.settings.appearance.theme}
              </div>
              <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                {(
                  [
                    { id: 'light', label: t.settings.appearance.light },
                    { id: 'dark', label: t.settings.appearance.dark },
                    { id: 'system', label: t.settings.appearance.system },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => updateUi({ theme: mode.id as ThemeMode })}
                    className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      settings.ui.theme === mode.id
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-sm font-medium text-slate-900 dark:text-slate-100 mb-2.5">
                {t.settings.appearance.accent}
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {accentSwatches.map((swatch) => {
                  const selected = settings.ui.accent === swatch.id;
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      onClick={() => updateUi({ accent: swatch.id })}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        selected
                          ? 'border-slate-900 dark:border-slate-100 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-50'
                          : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: swatch.hex }}
                      />
                      <span>{swatch.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <div className="text-sm font-medium text-slate-900 dark:text-slate-100 mb-2.5">
                  {t.settings.appearance.density}
                </div>
                <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  {(
                    [
                      { id: 'compact', label: t.settings.appearance.compact },
                      { id: 'comfortable', label: t.settings.appearance.comfortable },
                      { id: 'spacious', label: t.settings.appearance.spacious },
                    ] as const
                  ).map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => updateUi({ density: d.id as MessageDensity })}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        settings.ui.density === d.id
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-sm'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-sm font-medium text-slate-900 dark:text-slate-100 mb-2.5">
                  {t.settings.appearance.fontScale}
                </div>
                <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  {(
                    [
                      { id: 'sm', label: t.settings.appearance.small },
                      { id: 'md', label: t.settings.appearance.medium },
                      { id: 'lg', label: t.settings.appearance.large },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => updateUi({ fontScale: f.id as FontScale })}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        settings.ui.fontScale === f.id
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-sm'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <span className="text-sm text-slate-800 dark:text-slate-200">
                  {t.settings.appearance.showTimestamps}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.ui.showTimestamps}
                  onClick={() => updateUi({ showTimestamps: !settings.ui.showTimestamps })}
                  className={`w-11 h-6 rounded-full transition-colors relative shrink-0 cursor-pointer ${
                    settings.ui.showTimestamps ? 'accent-bg' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`block w-4 h-4 rounded-full bg-white transition-transform ${
                      settings.ui.showTimestamps ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-sm text-slate-800 dark:text-slate-200">
                  {t.settings.appearance.sendOnEnter}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.ui.sendOnEnter}
                  onClick={() => updateUi({ sendOnEnter: !settings.ui.sendOnEnter })}
                  className={`w-11 h-6 rounded-full transition-colors relative shrink-0 cursor-pointer ${
                    settings.ui.sendOnEnter ? 'accent-bg' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`block w-4 h-4 rounded-full bg-white transition-transform ${
                      settings.ui.sendOnEnter ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* VOICE TAB */}
        {activeTab === 'voice' && (
          <div className="space-y-6">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {t.settings.voice.autoRead}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {t.settings.voice.autoReadDesc}
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.voice.autoReadResponses}
                  onClick={() =>
                    updateVoice({ autoReadResponses: !settings.voice.autoReadResponses })
                  }
                  className={`w-11 h-6 rounded-full transition-colors relative shrink-0 cursor-pointer ${
                    settings.voice.autoReadResponses
                      ? 'accent-bg'
                      : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`block w-4 h-4 rounded-full bg-white transition-transform ${
                      settings.voice.autoReadResponses ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {t.settings.voice.handsFree}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {t.settings.voice.handsFreeDesc}
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.voice.handsFreeAutoSend}
                  onClick={() =>
                    updateVoice({ handsFreeAutoSend: !settings.voice.handsFreeAutoSend })
                  }
                  className={`w-11 h-6 rounded-full transition-colors relative shrink-0 cursor-pointer ${
                    settings.voice.handsFreeAutoSend
                      ? 'accent-bg'
                      : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`block w-4 h-4 rounded-full bg-white transition-transform ${
                      settings.voice.handsFreeAutoSend ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  {t.settings.voice.voiceSelect}
                </label>
                <select
                  value={settings.voice.voiceURI}
                  onChange={(e) => updateVoice({ voiceURI: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none"
                >
                  <option value="">{t.settings.voice.defaultVoice}</option>
                  {voices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400 mb-1">
                    <span>{t.settings.voice.rate}</span>
                    <span className="font-mono tabular-nums">{settings.voice.rate.toFixed(2)}x</span>
                  </div>
                  <input
                    type="range"
                    min={0.6}
                    max={1.8}
                    step={0.05}
                    value={settings.voice.rate}
                    onChange={(e) => updateVoice({ rate: Number(e.target.value) })}
                    className="w-full"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400 mb-1">
                    <span>{t.settings.voice.pitch}</span>
                    <span className="font-mono tabular-nums">{settings.voice.pitch.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.6}
                    max={1.5}
                    step={0.05}
                    value={settings.voice.pitch}
                    onChange={(e) => updateVoice({ pitch: Number(e.target.value) })}
                    className="w-full"
                  />
                </div>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => onSpeakSample(t.settings.voice.testVoiceSample)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>{t.settings.voice.testVoice}</span>
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
                {t.settings.voice.commandsTitle}
              </h3>
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {t.settings.voice.commandsList.map((cmd, i) => (
                  <div key={i} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                    <span className="font-mono text-xs accent-text">{cmd.phrase}</span>
                    <span className="text-xs text-slate-600 dark:text-slate-400">{cmd.action}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* PERSONA & LANGUAGE TAB */}
        {activeTab === 'persona' && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  {t.settings.persona.language}
                </label>
                <select
                  value={settings.language}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      language: e.target.value as LanguageCode,
                    })
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none"
                >
                  {(Object.keys(LANGUAGE_LABELS) as LanguageCode[]).map((code) => (
                    <option key={code} value={code}>
                      {LANGUAGE_LABELS[code]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  {t.settings.persona.assistantName}
                </label>
                <input
                  type="text"
                  value={settings.ui.assistantName}
                  onChange={(e) => updateUi({ assistantName: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {t.settings.persona.replyInUiLanguage}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {t.settings.persona.replyInUiLanguageDesc}
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.ui.replyInUiLanguage}
                onClick={() => updateUi({ replyInUiLanguage: !settings.ui.replyInUiLanguage })}
                className={`w-11 h-6 rounded-full transition-colors relative shrink-0 cursor-pointer ${
                  settings.ui.replyInUiLanguage ? 'accent-bg' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`block w-4 h-4 rounded-full bg-white transition-transform ${
                    settings.ui.replyInUiLanguage ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                {t.settings.persona.systemPrompt}
              </label>
              <textarea
                rows={4}
                value={settings.ui.systemPrompt}
                onChange={(e) => updateUi({ systemPrompt: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* DATA TAB */}
        {activeTab === 'data' && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {t.settings.data.storageTitle}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                {t.settings.data.storageDesc}
              </p>
            </div>

            <div className="py-3 border-y border-slate-200 dark:border-slate-800 flex items-center justify-between text-sm">
              <span className="text-slate-600 dark:text-slate-400">
                {t.settings.data.conversationsCount}
              </span>
              <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {conversationsCount}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onExportBackup}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium accent-bg whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>{t.settings.data.exportJsonAll}</span>
              </button>

              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>{t.settings.data.importJson}</span>
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onImportBackup(f);
                  e.target.value = '';
                }}
              />

              <button
                type="button"
                onClick={onResetDefaults}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{t.settings.data.resetDefaults}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
