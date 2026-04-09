import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'
import type { Settings, WorkbookData, TranslateRequest } from '@shared/types'

const api = {
  getSettings: (): Promise<Settings> => ipcRenderer.invoke('settings:get'),
  setSettings: (partial: Partial<Settings>): Promise<Settings> =>
    ipcRenderer.invoke('settings:set', partial),
  openFile: (): Promise<WorkbookData | null> => ipcRenderer.invoke('file:open'),
  llmHealthCheck: (): Promise<boolean> => ipcRenderer.invoke('llm:health'),
  translateCell: (req: TranslateRequest): Promise<string> =>
    ipcRenderer.invoke('llm:translate', req)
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
