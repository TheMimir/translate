import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'
import type { Settings, WorkbookData, TranslateRequest, TranslateProgress } from '@shared/types'

const api = {
  getSettings: (): Promise<Settings> => ipcRenderer.invoke('settings:get'),
  setSettings: (partial: Partial<Settings>): Promise<Settings> =>
    ipcRenderer.invoke('settings:set', partial),
  openFile: (): Promise<WorkbookData | null> => ipcRenderer.invoke('file:open'),
  saveFile: (data: WorkbookData): Promise<boolean> => ipcRenderer.invoke('file:save', data),
  saveFileAs: (data: WorkbookData): Promise<boolean> => ipcRenderer.invoke('file:saveAs', data),
  llmHealthCheck: (): Promise<boolean> => ipcRenderer.invoke('llm:health'),
  translateCell: (req: TranslateRequest): Promise<string> =>
    ipcRenderer.invoke('llm:translate', req),
  translateBatch: (params: {
    rows: Record<string, string>[]
    sourceCol: string
    targetCols: string[]
  }): Promise<Record<string, string>[]> => ipcRenderer.invoke('llm:translateBatch', params),
  cancelBatch: (): Promise<void> => ipcRenderer.invoke('llm:cancelBatch'),
  onTranslateProgress: (cb: (progress: TranslateProgress) => void): (() => void) => {
    const handler = (_e: Electron.IpcRendererEvent, progress: TranslateProgress): void =>
      cb(progress)
    ipcRenderer.on('translate:progress', handler)
    return () => ipcRenderer.removeListener('translate:progress', handler)
  }
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}
