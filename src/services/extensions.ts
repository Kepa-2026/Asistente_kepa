import type {
  BuiltInExtensionState,
  CustomExtension,
  LanguageCode,
  PromptTemplate,
  QuickNote,
} from '../types';

// Safe recursive-descent arithmetic & scientific expression evaluator (no eval/Function)
function evaluateMathExpression(expr: string): number {
  const input = expr.replace(/\s+/g, '');
  let pos = 0;

  function peek(): string {
    return input[pos] || '';
  }

  function consume(): string {
    return input[pos++] || '';
  }

  function parseExpression(): number {
    let val = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = consume();
      const right = parseTerm();
      val = op === '+' ? val + right : val - right;
    }
    return val;
  }

  function parseTerm(): number {
    let val = parsePower();
    while (peek() === '*' || peek() === '/' || peek() === '%') {
      const op = consume();
      const right = parsePower();
      if (op === '*') val *= right;
      else if (op === '/') {
        if (right === 0) throw new Error('Division by zero');
        val /= right;
      } else {
        val %= right;
      }
    }
    return val;
  }

  function parsePower(): number {
    let base = parseUnary();
    if (peek() === '^') {
      consume();
      const exp = parsePower();
      base = Math.pow(base, exp);
    }
    return base;
  }

  function parseUnary(): number {
    if (peek() === '-') {
      consume();
      return -parseUnary();
    }
    if (peek() === '+') {
      consume();
      return parseUnary();
    }
    return parsePrimary();
  }

  function parsePrimary(): number {
    if (peek() === '(') {
      consume();
      const val = parseExpression();
      if (consume() !== ')') throw new Error('Unclosed parenthesis');
      return val;
    }

    if (/[a-zA-Z]/.test(peek())) {
      let ident = '';
      while (/[a-zA-Z0-9_]/.test(peek())) {
        ident += consume();
      }
      const lower = ident.toLowerCase();
      if (lower === 'pi') return Math.PI;
      if (lower === 'e') return Math.E;

      if (consume() !== '(') throw new Error(`Unknown identifier: ${ident}`);
      const arg = parseExpression();
      if (consume() !== ')') throw new Error(`Expected closing ) for ${ident}`);

      switch (lower) {
        case 'sqrt':
          return Math.sqrt(arg);
        case 'abs':
          return Math.abs(arg);
        case 'sin':
          return Math.sin(arg);
        case 'cos':
          return Math.cos(arg);
        case 'tan':
          return Math.tan(arg);
        case 'log':
          return Math.log10(arg);
        case 'ln':
          return Math.log(arg);
        case 'round':
          return Math.round(arg);
        case 'floor':
          return Math.floor(arg);
        case 'ceil':
          return Math.ceil(arg);
        default:
          throw new Error(`Unsupported function: ${ident}`);
      }
    }

    let numStr = '';
    while (/[0-9.]/.test(peek())) {
      numStr += consume();
    }
    if (!numStr) throw new Error(`Unexpected token at position ${pos}`);
    const num = Number(numStr);
    if (Number.isNaN(num)) throw new Error(`Invalid number: ${numStr}`);
    return num;
  }

  const result = parseExpression();
  if (pos < input.length) {
    throw new Error(`Unexpected trailing character: "${input.slice(pos)}"`);
  }
  return result;
}

export interface ExtensionRunResult {
  handledLocally: boolean;
  localReply?: string;
  transformedPrompt?: string;
  extensionTag?: string;
  newNote?: QuickNote;
}

export async function processInputWithExtensions(params: {
  rawInput: string;
  builtIn: BuiltInExtensionState[];
  custom: CustomExtension[];
  notes: QuickNote[];
  templates: PromptTemplate[];
  language: LanguageCode;
}): Promise<ExtensionRunResult> {
  const trimmed = params.rawInput.trim();
  const isEnabled = (id: BuiltInExtensionState['id']) =>
    params.builtIn.some((e) => e.id === id && e.enabled);

  // Inject @notes / @notas context if mentioned anywhere
  let workingInput = trimmed;
  if (isEnabled('notes') && /@(notes|notas)\b/i.test(workingInput)) {
    const notesBlock =
      params.notes.length > 0
        ? params.notes.map((n, i) => `${i + 1}. ${n.title}: ${n.content}`).join('\n')
        : '(No local notes saved yet)';
    workingInput = `${workingInput}\n\n[Local Notes Context]\n${notesBlock}`;
  }

  if (!workingInput.startsWith('/')) {
    return { handledLocally: false, transformedPrompt: workingInput };
  }

  const spaceIdx = workingInput.indexOf(' ');
  const command = (spaceIdx === -1 ? workingInput : workingInput.slice(0, spaceIdx)).toLowerCase();
  const arg = spaceIdx === -1 ? '' : workingInput.slice(spaceIdx + 1).trim();

  // 1. Built-in /calc
  if ((command === '/calc' || command === '/math') && isEnabled('calculator')) {
    if (!arg) {
      return {
        handledLocally: true,
        extensionTag: 'Calculator',
        localReply: 'Usage: `/calc (120 * 1.21) + sqrt(144)`',
      };
    }
    try {
      const value = evaluateMathExpression(arg);
      const formatted = Number.isInteger(value) ? String(value) : Number(value.toFixed(8)).toString();
      return {
        handledLocally: true,
        extensionTag: 'Calculator',
        localReply: `\`${arg}\` = **${formatted}**`,
      };
    } catch (err) {
      return {
        handledLocally: true,
        extensionTag: 'Calculator',
        localReply: `Math syntax error: ${err instanceof Error ? err.message : 'Invalid expression'}`,
      };
    }
  }

  // 2. Built-in /note & /notes
  if ((command === '/note' || command === '/notes' || command === '/nota') && isEnabled('notes')) {
    if (!arg || command === '/notes') {
      if (params.notes.length === 0) {
        return {
          handledLocally: true,
          extensionTag: 'Local Notes',
          localReply: 'No local notes saved yet. Add one with `/note Your note text`.',
        };
      }
      const list = params.notes
        .map((n, idx) => `${idx + 1}. **${n.title}** — ${n.content}`)
        .join('\n');
      return {
        handledLocally: true,
        extensionTag: 'Local Notes',
        localReply: `### Saved Local Notes (${params.notes.length})\n\n${list}`,
      };
    }
    const newNote: QuickNote = {
      id: `note-${Date.now()}`,
      title: arg.slice(0, 40) + (arg.length > 40 ? '...' : ''),
      content: arg,
      createdAt: Date.now(),
    };
    return {
      handledLocally: true,
      extensionTag: 'Local Notes',
      newNote,
      localReply: `Saved to local notes:\n\n> ${arg}`,
    };
  }

  // 3. Built-in /format (JSON formatter)
  if ((command === '/format' || command === '/json') && isEnabled('formatter')) {
    if (!arg) {
      return {
        handledLocally: true,
        extensionTag: 'JSON Formatter',
        localReply: 'Usage: `/format {"key": "value"}`',
      };
    }
    try {
      const parsed = JSON.parse(arg);
      return {
        handledLocally: true,
        extensionTag: 'JSON Formatter',
        localReply: `\`\`\`json\n${JSON.stringify(parsed, null, 2)}\n\`\`\``,
      };
    } catch (err) {
      return {
        handledLocally: true,
        extensionTag: 'JSON Formatter',
        localReply: `Invalid JSON: ${err instanceof Error ? err.message : 'Parse error'}`,
      };
    }
  }

  // 4. Built-in /fetch (Web URL Reader)
  if ((command === '/fetch' || command === '/web') && isEnabled('web_reader')) {
    const parts = arg.split(/\s+/);
    const targetUrl = parts[0];
    const followUp = parts.slice(1).join(' ').trim();
    if (!targetUrl) {
      return {
        handledLocally: true,
        extensionTag: 'Web Reader',
        localReply: 'Usage: `/fetch https://example.com [optional question or prompt]`',
      };
    }
    const res = await fetch('/api/extensions/fetch-url', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: targetUrl }),
    });
    const data = (await res.json()) as {
      title?: string;
      url?: string;
      content?: string;
      error?: string;
    };
    if (!res.ok || data.error) {
      return {
        handledLocally: true,
        extensionTag: 'Web Reader',
        localReply: `Web Reader error: ${data.error || `HTTP ${res.status}`}`,
      };
    }

    const instruction =
      followUp || 'Summarize the key takeaways and structure of this page clearly.';
    return {
      handledLocally: false,
      extensionTag: 'Web Reader',
      transformedPrompt: `${instruction}\n\n---\nSource: ${data.title} (${data.url})\n\n${data.content}`,
    };
  }

  // 5. Built-in Prompt Templates
  if (isEnabled('templates')) {
    const matchedTemplate = params.templates.find(
      (t) => t.trigger.toLowerCase() === command
    );
    if (matchedTemplate) {
      const finalPrompt = matchedTemplate.prompt.includes('{{input}}')
        ? matchedTemplate.prompt.replace(/\{\{input\}\}/g, arg)
        : `${matchedTemplate.prompt}\n\n${arg}`;
      return {
        handledLocally: false,
        extensionTag: matchedTemplate.name,
        transformedPrompt: finalPrompt.trim(),
      };
    }
  }

  // 6. Custom User Extensions
  const customExt = params.custom.find(
    (c) => c.enabled && c.trigger.toLowerCase() === command
  );
  if (customExt) {
    if (customExt.mode === 'prompt') {
      const prefix = customExt.promptPrefix.trim();
      return {
        handledLocally: false,
        extensionTag: customExt.name,
        transformedPrompt: prefix ? `${prefix}\n\n${arg}`.trim() : arg,
      };
    }

    if (customExt.mode === 'webhook') {
      const res = await fetch('/api/extensions/webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          webhookUrl: customExt.webhookUrl,
          payload: {
            trigger: customExt.trigger,
            input: arg,
            language: params.language,
            timestamp: new Date().toISOString(),
          },
        }),
      });
      const data = (await res.json()) as { output?: string; error?: string };
      if (!res.ok || data.error) {
        return {
          handledLocally: true,
          extensionTag: customExt.name,
          localReply: `Webhook error: ${data.error || `HTTP ${res.status}`}`,
        };
      }
      return {
        handledLocally: true,
        extensionTag: customExt.name,
        localReply: data.output || '(Empty webhook response)',
      };
    }
  }

  return { handledLocally: false, transformedPrompt: workingInput };
}
