import { Card, Text, Badge, Group, Stack, ActionIcon } from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import { IconEdit } from '@tabler/icons-react'
import { formatDate } from '@utils/dateUtils'
import StudentForm from './StudentForm'

export default function StudentCard({ student }) {
  const [editOpened, { open, close }] = useDisclosure()

  return (
    <>
      <Card withBorder radius="md" p="md" style={{ backgroundColor: '#faf7f2' }}>
        <Group justify="space-between" align="flex-start" wrap="nowrap">
          <Stack gap={4} style={{ flex: 1, minWidth: 0 }}>
            <Group gap="xs" wrap="nowrap">
              <Text fw={700} size="sm" truncate>{student.name}</Text>
              <Badge
                color={student.is_active ? 'brand' : 'gray'}
                variant="light"
                size="xs"
              >
                {student.is_active ? 'Active' : 'Inactive'}
              </Badge>
            </Group>
            {student.batches?.name && (
              <Badge variant="dot" color="brand" size="xs" w="fit-content">
                {student.batches.name}
              </Badge>
            )}
            {student.parent_name && (
              <Text size="xs" c="dimmed">👤 {student.parent_name}</Text>
            )}
            {student.phone && (
              <Text size="xs" c="dimmed">📞 {student.phone}</Text>
            )}
            {student.email && (
              <Text size="xs" c="dimmed">✉️ {student.email}</Text>
            )}
            <Group gap="xs">
              <Text size="xs" c="dimmed">Joined {formatDate(student.joining_date)}</Text>
              <Text size="xs" fw={600} c="brand">₹{student.fees_amount?.toLocaleString()}/mo</Text>
            </Group>
          </Stack>
          <ActionIcon variant="light" color="brand" onClick={open} size="sm" mt={2}>
            <IconEdit size={14} />
          </ActionIcon>
        </Group>
      </Card>
      <StudentForm opened={editOpened} onClose={close} student={student} />
    </>
  )
}
