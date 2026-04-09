import ElectronStore from 'electron-store'
import type { Settings } from '@shared/types'

const defaults: Settings = {
  lmstudioUrl: 'http://localhost:1234/v1',
  modelId: 'gemma-4',
  recentFiles: []
}

const store = new ElectronStore<Settings>({ defaults })

export function getSettings(): Settings {
  return {
    lmstudioUrl: store.get('lmstudioUrl'),
    modelId: store.get('modelId'),
    recentFiles: store.get('recentFiles')
  }
}

export function setSettings(partial: Partial<Settings>): Settings {
  if (partial.lmstudioUrl !== undefined) store.set('lmstudioUrl', partial.lmstudioUrl)
  if (partial.modelId !== undefined) store.set('modelId', partial.modelId)
  if (partial.recentFiles !== undefined) store.set('recentFiles', partial.recentFiles)
  return getSettings()
}
