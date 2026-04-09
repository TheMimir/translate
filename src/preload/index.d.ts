import { ElectronAPI } from '@electron-toolkit/preload'
import type { Settings, WorkbookData, TranslateRequest, TranslateProgress } from '../shared/types'

interface TranslateAPI {
  getSettings(): Promise<Settings>
  setSettings(partial: Partial<Settings>): Promise<Settings>
  openFile(): Promise<WorkbookData | null>
  saveFile(data: WorkbookData): Promise<boolean>
  saveFileAs(data: WorkbookData): Promise<boolean>
  llmHealthCheck(): Promise<boolean>
  translateCell(req: TranslateRequest): Promise<string>
  translateBatch(params: {
    rows: Record<string, string>[]
    sourceCol: string
    targetCols: string[]
  }): Promise<Record<string, string>[]>
  cancelBatch(): Promise<void>
  onTranslateProgress(cb: (progress: TranslateProgress) => void): () => void
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: TranslateAPI
  }
}
