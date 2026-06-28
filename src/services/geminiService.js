import { GoogleGenerativeAI } from '@google/generative-ai';
import { SYSTEM_PROMPT } from '../prompts/systemPrompt';

const MODEL_FALLBACKS = [
  import.meta.env.VITE_GEMINI_MODEL,
  'gemini-2.0-flash-lite',
  'gemini-1.5-flash',
  'gemini-2.0-flash',
  'gemini-2.5-flash',
].filter(Boolean);

function getApiKey() {
  const key = import.meta.env.VITE_GEMINI_API_KEY;
  if (!key || key === 'your_gemini_api_key_here') {
    throw new Error(
      'Missing Gemini API key. Add VITE_GEMINI_API_KEY to your .env file.'
    );
  }
  return key;
}

function buildHistory(messages) {
  return messages
    .filter((m) => m.role === 'user' || m.role === 'assistant')
    .map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));
}

function parseRetrySeconds(message) {
  const match = message.match(/retry in ([\d.]+)s/i);
  return match ? Math.ceil(parseFloat(match[1])) + 1 : 25;
}

function formatApiError(err) {
  const msg = err?.message || String(err);

  if (msg.includes('429') || msg.includes('quota') || msg.includes('Quota exceeded')) {
    if (msg.includes('limit: 0')) {
      return `**Quota not available** for this model on your Google Cloud project.

This usually means:
1. **Free tier not activated** — link a billing account in [Google Cloud Console](https://console.cloud.google.com/billing) (you won't be charged on free tier limits)
2. **Wrong project** — create a new API key in [Google AI Studio](https://aistudio.google.com/apikey) from a project with quota
3. **Daily limit reached** — wait until tomorrow or enable billing for higher limits

Check usage: [ai.dev/rate-limit](https://ai.dev/rate-limit)`;
    }

    const seconds = parseRetrySeconds(msg);
    return `**Rate limit reached.** Too many requests. Please wait **${seconds} seconds** and try again.

Free tier limits: ~15 requests/minute. Tip: avoid sending many messages quickly.`;
  }

  if (msg.includes('401') || msg.includes('API key not valid') || msg.includes('invalid authentication')) {
    return `**Invalid API key.** Create a new key at [Google AI Studio](https://aistudio.google.com/apikey) and update your \`.env\` file.`;
  }

  return `**Error:** ${msg}`;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function throwIfAborted(signal) {
  if (signal?.aborted) {
    const err = new Error('Generation aborted');
    err.name = 'AbortError';
    throw err;
  }
}

async function streamWithModel(genAI, modelName, messages, onChunk, signal) {
  throwIfAborted(signal);

  const model = genAI.getGenerativeModel({
    model: modelName,
    systemInstruction: SYSTEM_PROMPT,
  });

  const history = buildHistory(messages.slice(0, -1));
  const lastMessage = messages[messages.length - 1];
  const chat = model.startChat({ history });
  const result = await chat.sendMessageStream(lastMessage.content);

  let fullText = '';
  for await (const chunk of result.stream) {
    throwIfAborted(signal);
    const text = chunk.text();
    if (text) {
      fullText += text;
      onChunk?.(fullText);
    }
  }

  return fullText;
}

export async function sendMessage(messages, onChunk, { signal } = {}) {
  const genAI = new GoogleGenerativeAI(getApiKey());
  const lastMessage = messages[messages.length - 1];

  if (!lastMessage || lastMessage.role !== 'user') {
    throw new Error('Last message must be from the user.');
  }

  let lastError = null;

  for (const modelName of MODEL_FALLBACKS) {
    throwIfAborted(signal);

    try {
      return await streamWithModel(genAI, modelName, messages, onChunk, signal);
    } catch (err) {
      if (err.name === 'AbortError') throw err;

      lastError = err;
      const msg = err?.message || '';

      if (msg.includes('429') && !msg.includes('limit: 0')) {
        await sleep(parseRetrySeconds(msg) * 1000);
        throwIfAborted(signal);
        try {
          return await streamWithModel(genAI, modelName, messages, onChunk, signal);
        } catch (retryErr) {
          if (retryErr.name === 'AbortError') throw retryErr;
          lastError = retryErr;
        }
      }

      if (msg.includes('429') || msg.includes('quota') || msg.includes('not found')) {
        continue;
      }

      throw new Error(formatApiError(err));
    }
  }

  throw new Error(formatApiError(lastError));
}

export function validateApiKey() {
  try {
    getApiKey();
    return { valid: true, error: null };
  } catch (err) {
    return { valid: false, error: err.message };
  }
}
