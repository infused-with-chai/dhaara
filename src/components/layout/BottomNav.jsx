import { Box, UnstyledButton, Text } from '@mantine/core'
import {
  IconLayoutDashboard,
  IconCalendarCheck,
  IconCurrencyRupee,
  IconUsers,
  IconChartBar,
} from '@tabler/icons-react'
import { useNavigate, useLocation } from 'react-router-dom'

const links = [
  { path: '/',           label: 'Dashboard',  icon: IconLayoutDashboard },
  { path: '/students',   label: 'Students',   icon: IconUsers },
  { path: '/attendance', label: 'Attendance', icon: IconCalendarCheck },
  { path: '/fees',       label: 'Fees',       icon: IconCurrencyRupee },
  { path: '/progress',   label: 'Progress',   icon: IconChartBar },
]

export default function BottomNav() {
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <Box
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 200,
        backgroundColor: '#ffffff',
        borderTop: '1px solid #e9ecef',
        display: 'flex',
        alignItems: 'stretch',
        height: 64,
        boxShadow: '0 -2px 12px rgba(0,0,0,0.08)',
      }}
    >
      {links.map(({ path, label, icon: Icon }) => {
        const active = location.pathname === path
        return (
          <UnstyledButton
            key={path}
            onClick={() => navigate(path)}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 2,
              color: active ? 'var(--mantine-color-brand-6)' : '#868e96',
              borderTop: active
                ? '2px solid var(--mantine-color-brand-6)'
                : '2px solid transparent',
              transition: 'color 0.15s',
              padding: '0 4px',
            }}
          >
            <Icon size={20} stroke={active ? 2 : 1.5} />
            <Text
              size="9px"
              fw={active ? 700 : 400}
              style={{ lineHeight: 1, letterSpacing: '0.01em' }}
            >
              {label}
            </Text>
          </UnstyledButton>
        )
      })}
    </Box>
  )
}
