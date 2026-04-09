import { MantineProvider, AppShell } from '@mantine/core'
import '@mantine/core/styles.css'

function App(): React.JSX.Element {
  return (
    <MantineProvider defaultColorScheme="dark">
      <AppShell header={{ height: 48 }} padding="md">
        <AppShell.Header
          style={{ display: 'flex', alignItems: 'center', padding: '0 16px' }}
        >
          <h1 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Translate</h1>
        </AppShell.Header>
        <AppShell.Main />
      </AppShell>
    </MantineProvider>
  )
}

export default App
