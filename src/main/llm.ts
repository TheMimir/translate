import OpenAI from 'openai'
import type { Settings } from '@shared/types'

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
