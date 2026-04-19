import {
  Stack, Title, SimpleGrid, Card, Text, Group, Badge, ThemeIcon,
  Skeleton, Alert, Button,
} from '@mantine/core'
import {
  IconUsers, IconCurrencyRupee, IconAlertCircle, IconActivity, IconPlus,
} from '@tabler/icons-react'
import { useDisclosure } from '@mantine/hooks'

import { useDashboardStats, useFeeSettings, useRedZone } from '@hooks/useFees'
import StudentForm from '@components/students/StudentForm'

function StatCard({ label, value, sub, icon: Icon, color }) {
  return (
    <Card style={{ backgroundColor: '#faf7f2' }}>
      <Group justify="space-between" align="flex-start" wrap="nowrap">
        <div>
          <Text size="xs" c="dimmed" tt="uppercase" fw={600} lh={1.2}>
            {label}
          </Text>
          <Text size="lg" fw={800} mt={2}>
            {value ?? <Skeleton h={24} w={60} />}
          </Text>
          {sub && <Text size="xs" c="dimmed">{sub}</Text>}
        </div>
        <ThemeIcon size="md" color={color} variant="light" radius="md">
          <Icon size={16} />
        </ThemeIcon>
      </Group>
    </Card>
  )
}

export default function DashboardPage() {
  const [addOpened, { open, close }] = useDisclosure()
  const { data: stats } = useDashboardStats()
  const { data: feeSettings } = useFeeSettings()
  const { data: redZone = [] } = useRedZone(feeSettings)

  return (
    <Stack gap="md">
      <Group justify="space-between" align="center">
        <Title order={3} c="brand">Dashboard</Title>
        <Button size="xs" leftSection={<IconPlus size={14} />} onClick={open}>
          Add Student
        </Button>
      </Group>

      {/* Stats — 2 columns */}
      <SimpleGrid cols={2} spacing="xs">
        <StatCard
          label="Active Students"
          value={stats?.activeStudents}
          icon={IconUsers}
          color="brand"
        />
        <StatCard
          label="Fees Collected"
          value={stats ? `₹${stats.feesCollected.toLocaleString()}` : undefined}
          sub="This month"
          icon={IconCurrencyRupee}
          color="green"
        />
        <StatCard
          label="Fees Due"
          value={stats ? `₹${stats.feesDueAmount.toLocaleString()}` : undefined}
          sub={stats ? `${stats.feesDueCount} student(s)` : undefined}
          icon={IconAlertCircle}
          color="orange"
        />
        <StatCard
          label="Avg Attendance"
          value={stats?.attendanceMonth != null ? `${stats.attendanceMonth}%` : '—'}
          sub={stats?.attendanceWeek != null ? `Week: ${stats.attendanceWeek}%` : 'This month'}
          icon={IconActivity}
          color="violet"
        />
      </SimpleGrid>

      {/* Red Zone */}
      {redZone.length > 0 && (
        <Alert
          icon={<IconAlertCircle size={16} />}
          title="Fees Overdue"
          color="red"
          variant="light"
          p="sm"
        >
          <Stack gap={4}>
            {redZone.map((s) => (
              <Group key={s.id} justify="space-between">
                <Text size="sm">{s.name}</Text>
                <Badge color="red" size="xs">{s.daysOverdue}d overdue</Badge>
              </Group>
            ))}
          </Stack>
        </Alert>
      )}

      <StudentForm opened={addOpened} onClose={close} />
    </Stack>
  )
}
