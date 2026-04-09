import { create } from 'zustand'
import type { WorkbookData, TranslateProgress } from '@shared/types'

interface TranslationState {
  workbook: WorkbookData | null
  sourceCol: string | null
  targetCols: string[]
  progress: TranslateProgress | null
  translating: boolean
  dirtyCells: Set<string>

  setWorkbook: (data: WorkbookData | null) => void
  setSourceCol: (col: string | null) => void
  setTargetCols: (cols: string[]) => void
  setProgress: (progress: TranslateProgress | null) => void
  startProgress: (total: number) => void
  updateProgress: (done: number, currentRow: number) => void
  finishProgress: () => void
  appendError: (error: string) => void
  updateCell: (rowIdx: number, colName: string, value: string) => void
  clearDirty: () => void
}

export const useTranslationStore = create<TranslationState>((set) => ({
  workbook: null,
  sourceCol: null,
  targetCols: [],
  progress: null,
  translating: false,
  dirtyCells: new Set(),

  setWorkbook: (data): void => set({ workbook: data }),
  setSourceCol: (col): void => set({ sourceCol: col }),
  setTargetCols: (cols): void => set({ targetCols: cols }),
  setProgress: (progress): void => set({ progress }),

  startProgress: (total): void =>
    set({ translating: true, progress: { done: 0, total, currentRow: 0, errors: [] } }),

  updateProgress: (done, currentRow): void =>
    set((s) => ({
      progress: s.progress ? { ...s.progress, done, currentRow } : null
    })),

  finishProgress: (): void => set({ translating: false }),

  appendError: (error): void =>
    set((s) => ({
      progress: s.progress ? { ...s.progress, errors: [...s.progress.errors, error] } : null
    })),

  updateCell: (rowIdx, colName, value): void =>
    set((s) => {
      if (!s.workbook) return s
      const rows = [...s.workbook.rows]
      rows[rowIdx] = { ...rows[rowIdx], [colName]: value }
      const dirtyCells = new Set(s.dirtyCells)
      dirtyCells.add(`${rowIdx}:${colName}`)
      return { workbook: { ...s.workbook, rows }, dirtyCells }
    }),

  clearDirty: (): void => set({ dirtyCells: new Set() })
}))
