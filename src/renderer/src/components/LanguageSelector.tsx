import { Select, MultiSelect, Group } from '@mantine/core'
import { useTranslationStore } from '../stores/translationStore'

export function LanguageSelector(): React.JSX.Element {
  const workbook = useTranslationStore((s) => s.workbook)
  const sourceCol = useTranslationStore((s) => s.sourceCol)
  const targetCols = useTranslationStore((s) => s.targetCols)
  const setSourceCol = useTranslationStore((s) => s.setSourceCol)
  const setTargetCols = useTranslationStore((s) => s.setTargetCols)

  const columnOptions = workbook?.columns.map((c) => ({ value: c, label: c })) ?? []
  const disabled = !workbook

  return (
    <Group gap="sm" mb="sm" grow>
      <Select
        label="소스 열"
        placeholder="원본 언어 열 선택"
        data={columnOptions}
        value={sourceCol}
        onChange={setSourceCol}
        disabled={disabled}
      />
      <MultiSelect
        label="대상 열"
        placeholder="번역 대상 열 선택"
        data={columnOptions}
        value={targetCols}
        onChange={setTargetCols}
        disabled={disabled}
      />
    </Group>
  )
}
