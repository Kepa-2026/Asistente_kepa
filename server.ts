import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isBlockedHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === 'localhost' ||
    lower === '127.0.0.1' ||
    lower === '::1' ||
    lower === '0.0.0.0' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal')
  ) {
    return true;
  }
  // Block private IPv4 ranges and cloud metadata IP
  const ipv4Match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(lower);
  if (ipv4Match) {
    const a = Number(ipv4Match[1]);
    const b = Number(ipv4Match[2]);
    if (
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    ) {
      return true;
    }
  }
  return false;
}

function validatePublicUrl(rawUrl: string): URL {
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only HTTP and HTTPS protocols are supported.');
  }
  if (isBlockedHostname(parsed.hostname)) {
    throw new Error('Private or loopback network addresses cannot be accessed from the server.');
  }
  return parsed;
}

function extractReadableText(html: string): { title: string; content: string } {
  const titleMatch = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  const title = titleMatch ? titleMatch[1].replace(/\s+/g, ' ').trim() : '';

  const cleaned = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<\/(p|div|h1|h2|h3|h4|h5|h6|li|tr|section|article|br)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n\n')
    .trim();

  return {
    title,
    content: cleaned.slice(0, 12000),
  };
}

interface IncomingMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      builtInApiConfigured: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  // Built-in External Cloud API route using @google/genai
  app.post('/api/chat/gemini', async (req: Request, res: Response) => {
    const body = req.body as {
      messages?: IncomingMessage[];
      systemInstruction?: string;
      model?: string;
    };

    const messages = Array.isArray(body.messages) ? body.messages : [];
    if (messages.length === 0) {
      res.status(400).json({ error: 'Messages array is required.' });
      return;
    }

    const allowedModels = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
    const selectedModel =
      typeof body.model === 'string' && allowedModels.includes(body.model)
        ? body.model
        : 'gemini-4-hydrogen';

    const contents = messages
      .filter((m) => m.role === 'user' || m.role === 'assistant')
      .map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: String(m.content || '') }],
      }));

    if (contents.length === 0) {
      res.status(400).json({ error: 'At least one user or assistant message is required.' });
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');

    try {
      const ai = getGeminiClient();
      const stream = await ai.models.generateContentStream({
        model: selectedModel,
        contents,
        config: body.systemInstruction
          ? { systemInstruction: String(body.systemInstruction) }
          : undefined,
      });

      for await (const chunk of stream) {
        if (chunk.text) {
          res.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
        }
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to generate response from API.';
      res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
      res.end();
    }
  });

  // Server-side proxy for remote public Ollama / Hermes / OpenAI-compatible APIs (avoids CORS)
  app.post('/api/proxy/chat', async (req: Request, res: Response) => {
    const body = req.body as {
      targetUrl?: string;
      apiKey?: string;
      payload?: unknown;
    };

    if (!body.targetUrl || typeof body.targetUrl !== 'string') {
      res.status(400).json({ error: 'targetUrl is required.' });
      return;
    }

    let parsedUrl: URL;
    try {
      parsedUrl = validatePublicUrl(body.targetUrl);
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Invalid target URL.',
      });
      return;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60000);

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (body.apiKey && typeof body.apiKey === 'string' && body.apiKey.trim()) {
        headers['Authorization'] = `Bearer ${body.apiKey.trim()}`;
      }

      const upstream = await fetch(parsedUrl.toString(), {
        method: 'POST',
        headers,
        body: JSON.stringify(body.payload ?? {}),
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (!upstream.ok) {
        const errText = await upstream.text().catch(() => upstream.statusText);
        res.status(upstream.status).json({
          error: `Upstream error (${upstream.status}): ${errText.slice(0, 500)}`,
        });
        return;
      }

      const contentType = upstream.headers.get('content-type') || 'application/json';
      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'no-cache');

      if (!upstream.body) {
        const txt = await upstream.text();
        res.send(txt);
        return;
      }

      const reader = upstream.body.getReader();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          res.write(Buffer.from(value));
        }
      }
      res.end();
    } catch (err) {
      clearTimeout(timeout);
      const message =
        err instanceof Error ? err.message : 'Error communicating with external endpoint.';
      if (!res.headersSent) {
        res.status(502).json({ error: message });
      } else {
        res.end();
      }
    }
  });

  // Web Reader extension endpoint
  app.post('/api/extensions/fetch-url', async (req: Request, res: Response) => {
    const body = req.body as { url?: string };
    if (!body.url || typeof body.url !== 'string') {
      res.status(400).json({ error: 'URL is required.' });
      return;
    }

    let parsed: URL;
    try {
      parsed = validatePublicUrl(body.url.trim());
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Invalid URL.',
      });
      return;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    try {
      const response = await fetch(parsed.toString(), {
        headers: {
          'User-Agent': 'VektorAssistant/1.0',
          Accept: 'text/html, text/plain, application/json',
        },
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (!response.ok) {
        res.status(response.status).json({
          error: `Could not fetch URL (HTTP ${response.status})`,
        });
        return;
      }

      const raw = await response.text();
      const contentType = response.headers.get('content-type') || '';

      if (contentType.includes('application/json') || contentType.includes('text/plain')) {
        res.json({
          url: parsed.toString(),
          title: parsed.hostname,
          content: raw.slice(0, 12000),
          length: raw.length,
        });
        return;
      }

      const extracted = extractReadableText(raw);
      res.json({
        url: parsed.toString(),
        title: extracted.title || parsed.hostname,
        content: extracted.content,
        length: extracted.content.length,
      });
    } catch (err) {
      clearTimeout(timeout);
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Failed to fetch URL.',
      });
    }
  });

  // Custom Webhook extension runner
  app.post('/api/extensions/webhook', async (req: Request, res: Response) => {
    const body = req.body as {
      webhookUrl?: string;
      payload?: unknown;
    };
    if (!body.webhookUrl || typeof body.webhookUrl !== 'string') {
      res.status(400).json({ error: 'webhookUrl is required.' });
      return;
    }

    let parsed: URL;
    try {
      parsed = validatePublicUrl(body.webhookUrl.trim());
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Invalid webhook URL.',
      });
      return;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    try {
      const response = await fetch(parsed.toString(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body.payload ?? {}),
        signal: controller.signal,
      });
      clearTimeout(timeout);
      const text = await response.text();
      res.json({
        status: response.status,
        ok: response.ok,
        output: text.slice(0, 8000),
      });
    } catch (err) {
      clearTimeout(timeout);
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Webhook request failed.',
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Vektor server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
