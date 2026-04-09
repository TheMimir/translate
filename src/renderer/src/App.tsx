import { useState } from 'react'
import { MantineProvider, AppShell, ActionIcon } from '@mantine/core'
import { Notifications } from '@mantine/notifications'
import '@mantine/core/styles.css'
import '@mantine/notifications/styles.css'
import { SettingsDialog } from './components/SettingsDialog'
import { FileToolbar } from './components/FileToolbar'
import { LanguageSelector } from './components/LanguageSelector'
import { TranslationGrid } from './components/TranslationGrid'

function App(): React.JSX.Element {
  const [settingsOpened, setSettingsOpened] = useState(false)

  return (
    <MantineProvider defaultColorScheme="dark">
      <Notifications position="top-right" />
      <AppShell header={{ height: 48 }} padding="md">
        <AppShell.Header
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 16px'
          }}
        >
          <h1 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Translate</h1>
          <ActionIcon
            variant="subtle"
            onClick={() => setSettingsOpened(true)}
            aria-label="Settings"
          >
            ⚙
          </ActionIcon>
        </AppShell.Header>
        <AppShell.Main>
          <FileToolbar />
          <LanguageSelector />
          <TranslationGrid />
        </AppShell.Main>
      </AppShell>
      <SettingsDialog opened={settingsOpened} onClose={() => setSettingsOpened(false)} />
    </MantineProvider>
  )
}

export default App
