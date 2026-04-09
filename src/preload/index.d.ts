import { ElectronAPI } from '@electron-toolkit/preload'
import type { Settings, WorkbookData } from '../shared/types'

interface TranslateAPI {
  getSettings(): Promise<Settings>
  setSettings(partial: Partial<Settings>): Promise<Settings>
  openFile(): Promise<WorkbookData | null>
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: TranslateAPI
  }
}
