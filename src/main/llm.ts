import OpenAI from 'openai'
import type { Settings, TranslateRequest, TranslateProgress } from '@shared/types'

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

interface BatchParams {
  rows: Record<string, string>[]
  sourceCol: string
  targetCols: string[]
  settings: Settings
  onProgress: (progress: TranslateProgress) => void
  signal: AbortSignal
}

export async function translateBatch({
  rows,
  sourceCol,
  targetCols,
  settings,
  onProgress,
  signal
}: BatchParams): Promise<Record<string, string>[]> {
  const total = rows.length * targetCols.length
  let done = 0
  const errors: string[] = []
  const result = rows.map((r) => ({ ...r }))

  for (let rowIdx = 0; rowIdx < rows.length; rowIdx++) {
    if (signal.aborted) break
    const sourceText = rows[rowIdx][sourceCol]
    if (!sourceText) {
      done += targetCols.length
      onProgress({ done, total, currentRow: rowIdx, errors })
      continue
    }

    for (const targetCol of targetCols) {
      if (signal.aborted) break
      try {
        const translated = await translateCell(
          { sourceText, sourceLang: sourceCol, targetLang: targetCol, model: settings.modelId },
          settings
        )
        result[rowIdx][targetCol] = translated
      } catch (e) {
        const msg = `Row ${rowIdx + 1}, ${targetCol}: ${e instanceof Error ? e.message : String(e)}`
        errors.push(msg)
      }
      done++
      onProgress({ done, total, currentRow: rowIdx, errors: [...errors] })
    }
  }

  return result
}
