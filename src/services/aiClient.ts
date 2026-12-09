import type { ChatMessage, LanguageCode, ProviderConfig } from '../types';
import { LANGUAGE_LABELS } from '../i18n/translations';

export interface StreamOptions {
  messages: ChatMessage[];
  provider: ProviderConfig;
  systemPrompt: string;
  language: LanguageCode;
  replyInUiLanguage: boolean;
  signal?: AbortSignal;
  onToken: (partialText: string) => void;
}

export interface StreamResult {
  fullText: string;
  providerLabel: string;
  modelLabel: string;
  latencyMs: number;
}

function normalizeBaseUrl(url: string): string {
  return url.trim().replace(/\/+$/, '');
}

function buildEffectiveSystemPrompt(
  basePrompt: string,
  language: LanguageCode,
  replyInUiLanguage: boolean
): string {
  const trimmed = basePrompt.trim();
  if (!replyInUiLanguage) return trimmed;
  const langName = LANGUAGE_LABELS[language];
  const directive = `Respond in ${langName} unless the user explicitly asks for another language.`;
  return trimmed ? `${trimmed}\n\n${directive}` : directive;
}

export function getActiveModelMeta(provider: ProviderConfig): {
  providerLabel: string;
  modelLabel: string;
} {
  switch (provider.kind) {
    case 'cloud':
      return { providerLabel: 'API Externa', modelLabel: provider.cloudModel };
    case 'ollama':
      return { providerLabel: 'Ollama', modelLabel: provider.ollamaModel || 'llama3.2' };
    case 'hermes':
      return { providerLabel: 'Hermes', modelLabel: provider.hermesModel || 'Hermes-3-Llama-3.1-8B' };
    case 'external':
      return {
        providerLabel: provider.externalName || 'External API',
        modelLabel: provider.externalModel || 'gpt-4o-mini',
      };
  }
}

async function readSseLines(
  body: ReadableStream<Uint8Array>,
  onLine: (dataStr: string) => void
): Promise<void> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      if (trimmed.startsWith('data:')) {
        onLine(trimmed.slice(5).trim());
      } else {
        onLine(trimmed);
      }
    }
  }
  if (buffer.trim()) {
    const trimmed = buffer.trim();
    onLine(trimmed.startsWith('data:') ? trimmed.slice(5).trim() : trimmed);
  }
}

export async function streamAssistantReply(opts: StreamOptions): Promise<StreamResult> {
  const startedAt = performance.now();
  const effectiveSystem = buildEffectiveSystemPrompt(
    opts.systemPrompt,
    opts.language,
    opts.replyInUiLanguage
  );
  const { provider } = opts;
  const meta = getActiveModelMeta(provider);

  const conversationPayload = opts.messages
    .filter((m) => m.role === 'user' || m.role === 'assistant')
    .map((m) => ({ role: m.role, content: m.content }));

  // 1. Built-in server-side Gemini API
  if (provider.kind === 'cloud') {
    const response = await fetch('/api/chat/gemini', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: conversationPayload,
        systemInstruction: effectiveSystem,
        model: provider.cloudModel,
      }),
      signal: opts.signal,
    });

    if (!response.ok || !response.body) {
      const errBody = await response.json().catch(() => ({ error: response.statusText }));
      throw new Error(errBody.error || `HTTP ${response.status}`);
    }

    let fullText = '';
    await readSseLines(response.body, (dataStr) => {
      if (dataStr === '[DONE]') return;
      try {
        const parsed = JSON.parse(dataStr) as { text?: string; error?: string; done?: boolean };
        if (parsed.error) throw new Error(parsed.error);
        if (parsed.text) {
          fullText += parsed.text;
          opts.onToken(fullText);
        }
      } catch (e) {
        if (e instanceof Error && e.message && !dataStr.startsWith('{')) return;
        if (e instanceof Error && !e.message.includes('JSON')) throw e;
      }
    });

    return {
      fullText,
      ...meta,
      latencyMs: Math.round(performance.now() - startedAt),
    };
  }

  // 2. Ollama protocol (also used when Hermes is set to Ollama mode)
  if (
    provider.kind === 'ollama' ||
    (provider.kind === 'hermes' && provider.hermesMode === 'ollama')
  ) {
    const baseUrl = normalizeBaseUrl(
      provider.kind === 'ollama' ? provider.ollamaBaseUrl : provider.hermesBaseUrl
    );
    const model =
      provider.kind === 'ollama' ? provider.ollamaModel : provider.hermesModel;
    const apiKey = provider.kind === 'hermes' ? provider.hermesApiKey : '';

    if (!baseUrl) throw new Error('Ollama base URL is required.');
    const targetUrl = `${baseUrl}/api/chat`;

    const ollamaMessages = effectiveSystem
      ? [{ role: 'system', content: effectiveSystem }, ...conversationPayload]
      : conversationPayload;

    const payload = {
      model,
      messages: ollamaMessages,
      stream: true,
      options: {
        temperature: provider.temperature,
        num_predict: provider.maxTokens,
      },
    };

    const response = provider.useServerProxy
      ? await fetch('/api/proxy/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ targetUrl, apiKey, payload }),
          signal: opts.signal,
        })
      : await fetch(targetUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(apiKey.trim() ? { Authorization: `Bearer ${apiKey.trim()}` } : {}),
          },
          body: JSON.stringify(payload),
          signal: opts.signal,
        });

    if (!response.ok || !response.body) {
      const errText = await response.text().catch(() => response.statusText);
      throw new Error(errText || `HTTP ${response.status}`);
    }

    let fullText = '';
    await readSseLines(response.body, (line) => {
      try {
        const parsed = JSON.parse(line) as {
          message?: { content?: string };
          response?: string;
          error?: string;
        };
        if (parsed.error) throw new Error(parsed.error);
        const piece = parsed.message?.content ?? parsed.response ?? '';
        if (piece) {
          fullText += piece;
          opts.onToken(fullText);
        }
      } catch (e) {
        if (e instanceof Error && !e.message.includes('JSON')) throw e;
      }
    });

    return {
      fullText,
      ...meta,
      latencyMs: Math.round(performance.now() - startedAt),
    };
  }

  // 3. OpenAI-compatible protocol (Hermes OpenAI mode or Custom External API)
  const isHermes = provider.kind === 'hermes';
  const rawBase = normalizeBaseUrl(
    isHermes ? provider.hermesBaseUrl : provider.externalBaseUrl
  );
  if (!rawBase) throw new Error('Endpoint base URL is required.');

  const targetUrl = rawBase.endsWith('/chat/completions')
    ? rawBase
    : `${rawBase}/chat/completions`;
  const model = isHermes ? provider.hermesModel : provider.externalModel;
  const apiKey = isHermes ? provider.hermesApiKey : provider.externalApiKey;

  const openAiMessages = effectiveSystem
    ? [{ role: 'system', content: effectiveSystem }, ...conversationPayload]
    : conversationPayload;

  const payload = {
    model,
    messages: openAiMessages,
    stream: true,
    temperature: provider.temperature,
    max_tokens: provider.maxTokens,
  };

  const response = provider.useServerProxy
    ? await fetch('/api/proxy/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetUrl, apiKey, payload }),
        signal: opts.signal,
      })
    : await fetch(targetUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(apiKey.trim() ? { Authorization: `Bearer ${apiKey.trim()}` } : {}),
        },
        body: JSON.stringify(payload),
        signal: opts.signal,
      });

  if (!response.ok || !response.body) {
    const errText = await response.text().catch(() => response.statusText);
    throw new Error(errText || `HTTP ${response.status}`);
  }

  let fullText = '';
  await readSseLines(response.body, (dataStr) => {
    if (dataStr === '[DONE]') return;
    try {
      const parsed = JSON.parse(dataStr) as {
        choices?: Array<{ delta?: { content?: string }; message?: { content?: string } }>;
        error?: { message?: string } | string;
      };
      if (parsed.error) {
        const msg =
          typeof parsed.error === 'string'
            ? parsed.error
            : parsed.error.message || 'Upstream API error';
        throw new Error(msg);
      }
      const piece =
        parsed.choices?.[0]?.delta?.content ??
        parsed.choices?.[0]?.message?.content ??
        '';
      if (piece) {
        fullText += piece;
        opts.onToken(fullText);
      }
    } catch (e) {
      if (e instanceof Error && !e.message.includes('JSON')) throw e;
    }
  });

  return {
    fullText,
    ...meta,
    latencyMs: Math.round(performance.now() - startedAt),
  };
}

export async function testProviderConnection(
  provider: ProviderConfig
): Promise<{ ok: boolean; detail: string; models?: string[] }> {
  try {
    if (provider.kind === 'cloud') {
      const res = await fetch('/api/health');
      const data = (await res.json()) as { ok: boolean; builtInApiConfigured: boolean };
      if (!data.builtInApiConfigured) {
        return {
          ok: false,
          detail: 'Server API key is not configured in environment secrets.',
        };
      }
      return { ok: true, detail: 'Built-in external API ready.', models: ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'] };
    }

    if (
      provider.kind === 'ollama' ||
      (provider.kind === 'hermes' && provider.hermesMode === 'ollama')
    ) {
      const base = normalizeBaseUrl(
        provider.kind === 'ollama' ? provider.ollamaBaseUrl : provider.hermesBaseUrl
      );
      const res = await fetch(`${base}/api/tags`);
      if (!res.ok) return { ok: false, detail: `HTTP ${res.status}` };
      const data = (await res.json()) as { models?: Array<{ name: string }> };
      const models = (data.models || []).map((m) => m.name);
      return {
        ok: true,
        detail: `${models.length} model(s) detected`,
        models,
      };
    }

    const isHermes = provider.kind === 'hermes';
    const base = normalizeBaseUrl(
      isHermes ? provider.hermesBaseUrl : provider.externalBaseUrl
    );
    const apiKey = isHermes ? provider.hermesApiKey : provider.externalApiKey;
    const modelsUrl = base.endsWith('/v1') ? `${base}/models` : `${base}/v1/models`;
    const res = await fetch(modelsUrl, {
      headers: apiKey.trim() ? { Authorization: `Bearer ${apiKey.trim()}` } : {},
    });
    if (!res.ok) return { ok: false, detail: `HTTP ${res.status}` };
    const data = (await res.json()) as { data?: Array<{ id: string }> };
    const models = (data.data || []).map((m) => m.id).slice(0, 30);
    return {
      ok: true,
      detail: `${models.length} model(s) available`,
      models,
    };
  } catch (err) {
    return {
      ok: false,
      detail: err instanceof Error ? err.message : 'Connection failed',
    };
  }
}
