import { NavLink, Stack, Text, Box, Divider } from '@mantine/core'
import {
  IconLayoutDashboard,
  IconUsers,
  IconChartBar,
  IconLogout,
} from '@tabler/icons-react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@contexts/AuthContext'

const links = [
  { path: '/', label: 'Dashboard', icon: IconLayoutDashboard },
  { path: '/students', label: 'Students', icon: IconUsers },
  { path: '/progress', label: 'Progress', icon: IconChartBar },
]

export default function NavBar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { logout } = useAuth()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <Stack h="100%" justify="space-between" p="sm">
      <Stack gap={4}>
        <Box py="md" px="sm">
          <Text fw={800} size="xl" c="brand">
            Nritya
          </Text>
          <Text size="xs" c="dimmed">
            Dance Institute
          </Text>
        </Box>
        <Divider mb="sm" />
        {links.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            label={label}
            leftSection={<Icon size={18} />}
            active={location.pathname === path}
            onClick={() => navigate(path)}
            styles={{ root: { borderRadius: 8 } }}
          />
        ))}
      </Stack>
      <Box>
        <Divider mb="sm" />
        <NavLink
          label="Logout"
          leftSection={<IconLogout size={18} />}
          onClick={handleLogout}
          c="red"
          styles={{ root: { borderRadius: 8 } }}
        />
      </Box>
    </Stack>
  )
}
