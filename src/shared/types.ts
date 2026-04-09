export interface WorkbookData {
  columns: string[]
  rows: Record<string, string>[]
}

export interface Settings {
  lmstudioUrl: string
  modelId: string
  recentFiles: string[]
}

export interface TranslateRequest {
  sourceText: string
  sourceLang: string
  targetLang: string
  model: string
}

export interface TranslateProgress {
  done: number
  total: number
  currentRow: number
  errors: string[]
}
