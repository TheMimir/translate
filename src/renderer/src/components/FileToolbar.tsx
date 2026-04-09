import { useEffect } from 'react'
import { Button, Group, Progress, Text } from '@mantine/core'
import { useTranslationStore } from '../stores/translationStore'

export function FileToolbar(): React.JSX.Element {
  const setWorkbook = useTranslationStore((s) => s.setWorkbook)
  const workbook = useTranslationStore((s) => s.workbook)
  const sourceCol = useTranslationStore((s) => s.sourceCol)
  const targetCols = useTranslationStore((s) => s.targetCols)
  const translating = useTranslationStore((s) => s.translating)
  const progress = useTranslationStore((s) => s.progress)
  const startProgress = useTranslationStore((s) => s.startProgress)
  const updateProgress = useTranslationStore((s) => s.updateProgress)
  const finishProgress = useTranslationStore((s) => s.finishProgress)
  const appendError = useTranslationStore((s) => s.appendError)
  const clearDirty = useTranslationStore((s) => s.clearDirty)

  useEffect(() => {
    const cleanup = window.api.onTranslateProgress((p) => {
      updateProgress(p.done, p.currentRow)
      for (const err of p.errors.slice(progress?.errors.length ?? 0)) {
        appendError(err)
      }
    })
    return cleanup
  }, [updateProgress, appendError, progress?.errors.length])

  const handleOpen = async (): Promise<void> => {
    const data = await window.api.openFile()
    if (data) setWorkbook(data)
  }

  const handleTranslate = async (): Promise<void> => {
    if (!workbook || !sourceCol || targetCols.length === 0) return
    const total = workbook.rows.length * targetCols.length
    startProgress(total)

    try {
      const result = await window.api.translateBatch({
        rows: workbook.rows,
        sourceCol,
        targetCols
      })
      setWorkbook({ ...workbook, rows: result })
    } finally {
      finishProgress()
    }
  }

  const handleCancel = (): void => {
    window.api.cancelBatch()
  }

  const handleSave = async (): Promise<void> => {
    if (!workbook) return
    const ok = await window.api.saveFile(workbook)
    if (ok) clearDirty()
  }

  const handleSaveAs = async (): Promise<void> => {
    if (!workbook) return
    const ok = await window.api.saveFileAs(workbook)
    if (ok) clearDirty()
  }

  const canTranslate = workbook && sourceCol && targetCols.length > 0 && !translating
  const pct = progress && progress.total > 0 ? (progress.done / progress.total) * 100 : 0

  return (
    <Group gap="sm" mb="sm" align="center">
      <Button variant="default" onClick={handleOpen} disabled={translating}>
        열기
      </Button>
      <Button variant="default" onClick={handleSave} disabled={!workbook || translating}>
        저장
      </Button>
      <Button variant="default" onClick={handleSaveAs} disabled={!workbook || translating}>
        다른 이름으로 저장
      </Button>
      <Button onClick={handleTranslate} disabled={!canTranslate}>
        번역 실행
      </Button>
      {translating && (
        <>
          <Progress value={pct} style={{ flex: 1, minWidth: 120 }} size="lg" />
          <Text size="sm">
            {progress?.done ?? 0}/{progress?.total ?? 0}
          </Text>
          <Button variant="light" color="red" onClick={handleCancel}>
            취소
          </Button>
        </>
      )}
    </Group>
  )
}
