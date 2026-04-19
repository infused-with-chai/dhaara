import { useState } from 'react'
import {
  Box,
  Paper,
  Stack,
  Title,
  Text,
  TextInput,
  PasswordInput,
  Button,
} from '@mantine/core'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@contexts/AuthContext'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  function handleLogin(e) {
    e.preventDefault()
    if (!email || !password) return
    setLoading(true)
    setTimeout(() => {
      login()
      navigate('/')
    }, 600)
  }

  return (
    <Box
      style={{
        minHeight: '100dvh',
        background: 'linear-gradient(160deg, #3a8c3a 0%, #2a6e2a 60%, #1c541c 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
    >
      {/* Branding */}
      <Stack align="center" gap={4} mb={32}>
        <Text fw={900} size="28px" c="white" lh={1.1} ta="center">
          Dhaara Arts Collective
        </Text>
        <Text size="sm" c="rgba(255,255,255,0.75)" ta="center">
          Faculty Portal
        </Text>
      </Stack>

      {/* Card */}
      <Paper
        p="xl"
        radius="lg"
        shadow="xl"
        w="100%"
        maw={380}
        style={{ backgroundColor: '#faf7f2' }}
      >
        <Stack gap="sm">
          <Title order={4} c="brand" ta="center" mb={4}>
            Welcome back
          </Title>
          <form onSubmit={handleLogin}>
            <Stack gap="sm">
              <TextInput
                label="Email"
                placeholder="faculty@dhaara.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                size="md"
                required
              />
              <PasswordInput
                label="Password"
                placeholder="Your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                size="md"
                required
              />
              <Button
                type="submit"
                fullWidth
                mt="xs"
                size="md"
                loading={loading}
              >
                Login
              </Button>
            </Stack>
          </form>
          <Text size="xs" c="dimmed" ta="center" mt={4}>
            Enter any email and password to continue
          </Text>
        </Stack>
      </Paper>
    </Box>
  )
}
