import { useState, useEffect } from 'react'
import { Modal, TextInput, Button, Group, Stack } from '@mantine/core'
import type { Settings } from '@shared/types'

interface Props {
  opened: boolean
  onClose: () => void
}

export function SettingsDialog({ opened, onClose }: Props): React.JSX.Element {
  const [url, setUrl] = useState('')
  const [modelId, setModelId] = useState('')

  useEffect(() => {
    if (opened) {
      window.api.getSettings().then((s: Settings) => {
        setUrl(s.lmstudioUrl)
        setModelId(s.modelId)
      })
    }
  }, [opened])

  const handleSave = async (): Promise<void> => {
    await window.api.setSettings({ lmstudioUrl: url, modelId })
    onClose()
  }

  return (
    <Modal opened={opened} onClose={onClose} title="설정" centered>
      <Stack gap="sm">
        <TextInput label="LMStudio URL" value={url} onChange={(e) => setUrl(e.currentTarget.value)} />
        <TextInput label="Model ID" value={modelId} onChange={(e) => setModelId(e.currentTarget.value)} />
        <Group justify="flex-end">
          <Button variant="default" onClick={onClose}>취소</Button>
          <Button onClick={handleSave}>저장</Button>
        </Group>
      </Stack>
    </Modal>
  )
}
