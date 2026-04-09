import { useState, useEffect } from 'react'
import { Modal, TextInput, Button, Group, Stack } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import type { Settings } from '@shared/types'

interface Props {
  opened: boolean
  onClose: () => void
}

export function SettingsDialog({ opened, onClose }: Props): React.JSX.Element {
  const [url, setUrl] = useState('')
  const [modelId, setModelId] = useState('')
  const [testing, setTesting] = useState(false)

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

  const handleTest = async (): Promise<void> => {
    setTesting(true)
    await window.api.setSettings({ lmstudioUrl: url, modelId })
    const ok = await window.api.llmHealthCheck()
    setTesting(false)
    notifications.show({
      title: ok ? '연결 성공' : '연결 실패',
      message: ok ? 'LMStudio에 연결되었습니다' : 'LMStudio에 연결할 수 없습니다',
      color: ok ? 'green' : 'red'
    })
  }

  return (
    <Modal opened={opened} onClose={onClose} title="설정" centered>
      <Stack gap="sm">
        <TextInput
          label="LMStudio URL"
          value={url}
          onChange={(e) => setUrl(e.currentTarget.value)}
        />
        <TextInput
          label="Model ID"
          value={modelId}
          onChange={(e) => setModelId(e.currentTarget.value)}
        />
        <Group justify="flex-end">
          <Button variant="light" onClick={handleTest} loading={testing}>
            연결 테스트
          </Button>
          <Button variant="default" onClick={onClose}>
            취소
          </Button>
          <Button onClick={handleSave}>저장</Button>
        </Group>
      </Stack>
    </Modal>
  )
}
