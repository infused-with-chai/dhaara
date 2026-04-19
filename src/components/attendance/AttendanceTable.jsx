import {
  Table, Switch, Badge, Text, Skeleton, Group, Tooltip,
} from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import { IconStar } from '@tabler/icons-react'
import { notifications } from '@mantine/notifications'
import { useUpsertAttendance } from '@hooks/useAttendance'
import { toDBDate } from '@utils/dateUtils'
import AttendanceModal from './AttendanceModal'

// Clickable rating badges — opens modal
function RatingsCell({ row, date }) {
  const [opened, { open, close }] = useDisclosure()
  const att = row.attendance

  if (!att.is_present) {
    return <Text size="xs" c="dimmed">—</Text>
  }

  const hasRatings = att.footwork != null

  return (
    <>
      <Tooltip label={att.notes ? `Feedback: "${att.notes}"` : 'Tap to add ratings & feedback'} withArrow multiline maw={220}>
        <Group gap={4} style={{ cursor: 'pointer' }} onClick={open} wrap="nowrap">
          {hasRatings ? (
            <>
              <Badge size="xs" color="teal"   variant="light">F {att.footwork}</Badge>
              <Badge size="xs" color="violet" variant="light">E {att.expressions}</Badge>
              <Badge size="xs" color="brand"  variant="light">P {att.postures}</Badge>
              {att.notes && (
                <Text size="xs" c="dimmed" fs="italic" style={{ maxWidth: 160 }}>
                  "{att.notes}"
                </Text>
              )}
            </>
          ) : (
            <Group gap={4} c="dimmed">
              <IconStar size={12} />
              <Text size="xs">Rate</Text>
            </Group>
          )}
        </Group>
      </Tooltip>

      <AttendanceModal
        opened={opened}
        onClose={close}
        student={{ id: row.id, name: row.name }}
        date={date}
        existingRecord={att.student_id ? att : null}
      />
    </>
  )
}

// Inline present/absent switch
function AttendanceSwitch({ row, date }) {
  const upsert = useUpsertAttendance()
  const att = row.attendance

  async function handleToggle(checked) {
    try {
      await upsert.mutateAsync({
        student_id:  row.id,
        date:        toDBDate(date),
        is_present:  checked,
        footwork:    checked ? (att.footwork    ?? null) : null,
        expressions: checked ? (att.expressions ?? null) : null,
        postures:    checked ? (att.postures    ?? null) : null,
        notes:       checked ? (att.notes       ?? null) : null,
      })
    } catch {
      notifications.show({ message: 'Failed to save attendance', color: 'red' })
    }
  }

  return (
    <Switch
      checked={att.is_present}
      onChange={(e) => handleToggle(e.currentTarget.checked)}
      color="green"
      size="sm"
      onLabel="Yes"
      offLabel="No"
    />
  )
}

export default function AttendanceTable({ rows, date, isLoading }) {
  if (isLoading) {
    return (
      <Table>
        <Table.Tbody>
          {Array.from({ length: 5 }).map((_, i) => (
            <Table.Tr key={i}>
              {Array.from({ length: 4 }).map((__, j) => (
                <Table.Td key={j}><Skeleton h={20} /></Table.Td>
              ))}
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    )
  }

  if (!rows?.length) {
    return (
      <Text c="dimmed" ta="center" py="xl">
        No students found for this selection.
      </Text>
    )
  }

  return (
    <Table.ScrollContainer minWidth={420}>
      <Table striped highlightOnHover>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Student</Table.Th>
            <Table.Th>Batch</Table.Th>
            <Table.Th>Present</Table.Th>
            <Table.Th>Ratings (F / E / P)</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {rows.map((row) => (
            <Table.Tr key={row.id}>
              <Table.Td fw={500} style={{ whiteSpace: 'nowrap' }}>
                {row.name}
              </Table.Td>
              <Table.Td>
                <Badge variant="dot" color="brand" size="xs">
                  {row.batches?.name || '—'}
                </Badge>
              </Table.Td>
              <Table.Td>
                <AttendanceSwitch row={row} date={date} />
              </Table.Td>
              <Table.Td>
                <RatingsCell row={row} date={date} />
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Table.ScrollContainer>
  )
}
