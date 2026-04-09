import OpenAI from 'openai'
import type { Settings, TranslateRequest } from '@shared/types'

function systemPrompt(sourceLang: string, targetLang: string): string {
  return `You are a professional game localization translator.
Translate from ${sourceLang} to ${targetLang}.
Preserve placeholders like {0}, %s, <color=#FF0>, \\n exactly.
Return ONLY the translated text, no explanations, no quotes.`
}

export function createClient(settings: Settings): OpenAI {
  return new OpenAI({
    baseURL: settings.lmstudioUrl,
    apiKey: 'lm-studio'
  })
}

export async function healthCheck(settings: Settings): Promise<boolean> {
  const client = createClient(settings)
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 5000)
  try {
    await client.models.list({ signal: controller.signal })
    return true
  } catch {
    return false
  } finally {
    clearTimeout(timeout)
  }
}

export async function translateCell(req: TranslateRequest, settings: Settings): Promise<string> {
  const client = createClient(settings)
  const response = await client.chat.completions.create({
    model: req.model,
    temperature: 0.3,
    messages: [
      { role: 'system', content: systemPrompt(req.sourceLang, req.targetLang) },
      { role: 'user', content: req.sourceText }
    ]
  })
  return response.choices[0]?.message?.content?.trim() ?? ''
}
