import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

const dailyUsage = new Map();

export function isAiConfigured() {
  return Boolean(env.enableAi && env.geminiApiKey);
}

function checkQuota(userId) {
  const day = new Date().toISOString().slice(0, 10);
  const key = `${userId}:${day}`;
  const count = dailyUsage.get(key) || 0;
  if (count >= env.aiDailyLimit) {
    throw new AppError(429, `Daily AI request limit (${env.aiDailyLimit}) reached. Try again tomorrow.`);
  }
  dailyUsage.set(key, count + 1);
}

export async function generateAiText({ userId, systemPrompt, messages, temperature = 0.4 }) {
  if (!isAiConfigured()) {
    throw new AppError(
      503,
      'AI Tutor is not configured yet. Add GEMINI_API_KEY in server/.env to enable live AI responses.'
    );
  }
  checkQuota(userId);

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(env.aiModel)}:generateContent?key=${encodeURIComponent(env.geminiApiKey)}`;
  const contents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: String(m.content || '').slice(0, 12000) }],
  }));

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), env.aiTimeoutMs);

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: { temperature, maxOutputTokens: 2048 },
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new AppError(502, data.error?.message || 'AI provider returned an error.');
    }
    const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || '';
    const tokenUsage = data.usageMetadata?.totalTokenCount || 0;
    return { text, tokenUsage, provider: env.aiProvider };
  } catch (err) {
    if (err.name === 'AbortError') throw new AppError(504, 'AI request timed out. Please try again.');
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export function chunkTranscript(transcript = '', maxChars = 6000) {
  const clean = String(transcript || '').trim();
  if (!clean) return [];
  const chunks = [];
  for (let i = 0; i < clean.length; i += maxChars) {
    chunks.push(clean.slice(i, i + maxChars));
  }
  return chunks;
}

export function parseSubtitleText(raw = '') {
  // Strip SRT/VTT sequence numbers and formatting while keeping timestamps and spoken text
  return String(raw || '')
    .replace(/^WEBVTT\s*/i, '')
    .replace(/^\d+\s*$/gm, '')
    .replace(/(\d{2}:\d{2}:\d{2})[.,]\d{3}\s*-->\s*\d{2}:\d{2}:\d{2}[.,]\d{3}/g, '[$1]')
    .replace(/<[^>]+>/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
