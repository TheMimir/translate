import { ElectronAPI } from '@electron-toolkit/preload'
import type { Settings, WorkbookData, TranslateRequest } from '../shared/types'

interface TranslateAPI {
  getSettings(): Promise<Settings>
  setSettings(partial: Partial<Settings>): Promise<Settings>
  openFile(): Promise<WorkbookData | null>
  llmHealthCheck(): Promise<boolean>
  translateCell(req: TranslateRequest): Promise<string>
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: TranslateAPI
  }
}
