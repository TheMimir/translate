import { ipcMain, dialog, BrowserWindow } from 'electron'
import { getSettings, setSettings } from './store'
import { readWorkbook } from './excel'
import { healthCheck, translateCell } from './llm'
import type { Settings, WorkbookData, TranslateRequest } from '@shared/types'

let currentFilePath: string | null = null

export function getCurrentFilePath(): string | null {
  return currentFilePath
}

export function registerIpcHandlers(): void {
  ipcMain.handle('settings:get', () => getSettings())
  ipcMain.handle('settings:set', (_e, partial: Partial<Settings>) => setSettings(partial))

  ipcMain.handle('file:open', async (): Promise<WorkbookData | null> => {
    const win = BrowserWindow.getFocusedWindow()
    if (!win) return null

    const result = await dialog.showOpenDialog(win, {
      filters: [{ name: 'Excel', extensions: ['xlsx', 'xls'] }],
      properties: ['openFile']
    })

    if (result.canceled || result.filePaths.length === 0) return null

    const filePath = result.filePaths[0]
    currentFilePath = filePath
    const data = await readWorkbook(filePath)

    const settings = getSettings()
    const recent = [filePath, ...settings.recentFiles.filter((f) => f !== filePath)].slice(0, 10)
    setSettings({ recentFiles: recent })

    return data
  })

  ipcMain.handle('llm:health', async () => {
    const settings = getSettings()
    return healthCheck(settings)
  })

  ipcMain.handle('llm:translate', async (_e, req: TranslateRequest) => {
    const settings = getSettings()
    return translateCell(req, settings)
  })
}
