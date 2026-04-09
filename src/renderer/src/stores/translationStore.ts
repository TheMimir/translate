import { create } from 'zustand'
import type { WorkbookData, TranslateProgress } from '@shared/types'

interface TranslationState {
  workbook: WorkbookData | null
  sourceCol: string | null
  targetCols: string[]
  progress: TranslateProgress | null

  setWorkbook: (data: WorkbookData | null) => void
  setSourceCol: (col: string | null) => void
  setTargetCols: (cols: string[]) => void
  setProgress: (progress: TranslateProgress | null) => void
}

export const useTranslationStore = create<TranslationState>((set) => ({
  workbook: null,
  sourceCol: null,
  targetCols: [],
  progress: null,

  setWorkbook: (data): void => set({ workbook: data }),
  setSourceCol: (col): void => set({ sourceCol: col }),
  setTargetCols: (cols): void => set({ targetCols: cols }),
  setProgress: (progress): void => set({ progress })
}))
