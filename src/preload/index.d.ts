import { ElectronAPI } from '@electron-toolkit/preload'
import type { Settings } from '../shared/types'

interface TranslateAPI {
  getSettings(): Promise<Settings>
  setSettings(partial: Partial<Settings>): Promise<Settings>
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: TranslateAPI
  }
}
