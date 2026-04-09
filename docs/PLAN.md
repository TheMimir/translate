# Translate — Implementation Plan

## Overview

Team-oriented game localization desktop tool using Electron, React, and LMStudio (Gemma 4).

## Phases

### Phase 0: Scaffold
- Electron-vite React-TS scaffold
- Minimal App shell, directory structure, path aliases

### Phase 1: UI Frame and Types
- Mantine v7 provider with AppShell
- Zustand store skeleton
- Shared TypeScript types (WorkbookData, Settings, TranslateRequest, TranslateProgress)

### Phase 2: Settings System
- electron-store with typed defaults (lmstudioUrl, modelId, recentFiles)
- IPC handlers: settings:get, settings:set
- Settings dialog with save/cancel

### Phase 3: Excel Reader
- ExcelJS readWorkbook (first sheet, row 1 headers)
- IPC handler: file:open with dialog.showOpenDialog
- Recent files tracking

### Phase 4: Grid Rendering
- TanStack React Table with dynamic columns
- FileToolbar with open button
- Grid styles (sticky headers, empty cell highlighting)

### Phase 5: Language Selector
- Source column Select, target columns MultiSelect
- Blue/orange badges on grid headers for SRC/TGT columns

### Phase 6: LLM Client
- OpenAI SDK client with baseURL swap for LMStudio
- Health check with 5s timeout
- Settings dialog integration with connection test button

### Phase 7: Single-cell Translate
- translateCell using chat.completions.create (temperature 0.3)
- System prompt for game localization with placeholder preservation
- IPC handler: llm:translate

### Phase 8: Batch Translate
- Sequential loop over rows x targetCols
- Progress streaming via event.sender.send
- Cancel support via AbortController
- Progress bar and cancel button in toolbar

### Phase 9: Excel Writer
- ExcelJS writeWorkbook
- IPC handlers: file:save (overwrite current), file:saveAs (dialog)
- Save/SaveAs buttons in toolbar

### Phase 10: Inline Editing
- Double-click to edit cells, blur/Enter to commit
- Dirty cell tracking (yellow highlight + asterisk marker)
- Clear dirty state on save

### Phase 11: Packaging and Docs
- electron-builder config (appId, productName)
- README with setup and usage instructions
- This plan document

## Security

- `nodeIntegration: false`, `contextIsolation: true`
- All filesystem and LLM calls through main process IPC
- Preload uses contextBridge to expose typed API
