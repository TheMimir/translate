import { Button, Group } from '@mantine/core'
import { useTranslationStore } from '../stores/translationStore'

export function FileToolbar(): React.JSX.Element {
  const setWorkbook = useTranslationStore((s) => s.setWorkbook)

  const handleOpen = async (): Promise<void> => {
    const data = await window.api.openFile()
    if (data) setWorkbook(data)
  }

  return (
    <Group gap="sm" mb="sm">
      <Button variant="default" onClick={handleOpen}>열기</Button>
    </Group>
  )
}
