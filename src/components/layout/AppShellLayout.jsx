import { Box } from '@mantine/core'
import { Outlet } from 'react-router-dom'
import BottomNav from './BottomNav'
import TopBar from './TopBar'

export default function AppShellLayout() {
  return (
    <Box
      style={{
        minHeight: '100dvh',
        backgroundColor: '#f5f0e8',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <TopBar />
      <Box
        style={{
          flex: 1,
          padding: '12px 16px',
          paddingBottom: 80,
          paddingTop: 64 + 12,
          maxWidth: 640,
          width: '100%',
          margin: '0 auto',
        }}
      >
        <Outlet />
      </Box>
      <BottomNav />
    </Box>
  )
}
