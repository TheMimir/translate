import { ipcMain } from 'electron'
import { getSettings, setSettings } from './store'
import type { Settings } from '@shared/types'

export function registerIpcHandlers(): void {
  ipcMain.handle('settings:get', () => getSettings())
  ipcMain.handle('settings:set', (_e, partial: Partial<Settings>) => setSettings(partial))
}
