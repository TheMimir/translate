import { ipcMain, dialog, BrowserWindow } from 'electron'
import { getSettings, setSettings } from './store'
import { readWorkbook, writeWorkbook } from './excel'
import { healthCheck, translateCell, translateBatch } from './llm'
import type { Settings, WorkbookData, TranslateRequest } from '@shared/types'

let currentFilePath: string | null = null
let batchAbort: AbortController | null = null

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

  ipcMain.handle(
    'llm:translateBatch',
    async (
      event,
      params: { rows: Record<string, string>[]; sourceCol: string; targetCols: string[] }
    ) => {
      const settings = getSettings()
      batchAbort = new AbortController()
      const result = await translateBatch({
        rows: params.rows,
        sourceCol: params.sourceCol,
        targetCols: params.targetCols,
        settings,
        signal: batchAbort.signal,
        onProgress: (progress) => {
          event.sender.send('translate:progress', progress)
        }
      })
      batchAbort = null
      return result
    }
  )

  ipcMain.handle('llm:cancelBatch', () => {
    batchAbort?.abort()
    batchAbort = null
  })

  ipcMain.handle('file:save', async (_e, data: WorkbookData): Promise<boolean> => {
    if (!currentFilePath) return false
    await writeWorkbook(currentFilePath, data)
    return true
  })

  ipcMain.handle('file:saveAs', async (_e, data: WorkbookData): Promise<boolean> => {
    const win = BrowserWindow.getFocusedWindow()
    if (!win) return false

    const result = await dialog.showSaveDialog(win, {
      filters: [{ name: 'Excel', extensions: ['xlsx'] }],
      defaultPath: currentFilePath ?? undefined
    })

    if (result.canceled || !result.filePath) return false
    currentFilePath = result.filePath
    await writeWorkbook(result.filePath, data)
    return true
  })
}
