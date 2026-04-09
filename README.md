# Translate

팀 공유 게임 로컬라이제이션 번역 툴 — LMStudio + Gemma 4 기반 데스크톱 앱

## Stack

- **Electron** + TypeScript (electron-vite)
- **React 19** + Vite
- **Mantine v7** (UI components)
- **Zustand** (state management)
- **ExcelJS** (xlsx read/write)
- **TanStack Table v8** (grid rendering)
- **OpenAI SDK** (LMStudio OpenAI-compatible API)
- **electron-store** (settings persistence)
- **electron-builder** (packaging)

## Prerequisites

1. **Node.js** 18+
2. **LMStudio** running locally with the OpenAI-compatible server enabled
3. **Gemma 4** model loaded in LMStudio

## Setup

```bash
npm install
npm run dev
```

## LMStudio Configuration

Default settings (configurable in the app's Settings dialog):

| Setting | Default |
|---------|---------|
| URL | `http://localhost:1234/v1` |
| Model | `gemma-4` |
| API Key | `lm-studio` (hardcoded) |

## Usage

1. Open an `.xlsx` file via the toolbar
2. Select the source language column and target language column(s)
3. Click "번역 실행" to batch-translate all rows
4. Edit cells inline by double-clicking
5. Save the result via "저장" or "다른 이름으로 저장"

## Development

```bash
npm run dev          # Start dev server with HMR
npm run build        # Typecheck + bundle
npm run typecheck    # TypeScript check only
npm run lint         # ESLint
```

## Build

```bash
npm run build:win    # Windows
npm run build:mac    # macOS
npm run build:linux  # Linux
```
