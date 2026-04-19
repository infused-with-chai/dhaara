import { Box, Group, Text, ActionIcon } from '@mantine/core'
import { IconLogout } from '@tabler/icons-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@contexts/AuthContext'

export default function TopBar() {
  const { logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <Box
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 200,
        height: 56,
        backgroundColor: 'var(--mantine-color-brand-6)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 16px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
      }}
    >
      <Group justify="space-between" w="100%" maw={640} mx="auto">
        <Box>
          <Text fw={800} size="md" c="white" lh={1.2}>
            Dhaara Arts Collective
          </Text>
          <Text size="10px" c="rgba(255,255,255,0.75)" lh={1}>
            Faculty Portal
          </Text>
        </Box>
        <ActionIcon
          variant="transparent"
          c="white"
          onClick={handleLogout}
          title="Logout"
        >
          <IconLogout size={20} />
        </ActionIcon>
      </Group>
    </Box>
  )
}
