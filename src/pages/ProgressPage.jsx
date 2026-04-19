import {
  Stack, Title, Group, Select, Button, SimpleGrid,
  Text, Table, Badge, ActionIcon, Tooltip,
} from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import { IconSparkles, IconLayoutGrid, IconTable } from '@tabler/icons-react'
import { useState } from 'react'


import { useBatchOptions } from '@hooks/useBatches'
import { useProgressData } from '@hooks/useProgress'
import { MONTHS } from '@/constants'
import { currentYear, currentMonth } from '@utils/dateUtils'
import ProgressCard from '@components/progress/ProgressCard'
import AISummaryModal from '@components/progress/AISummaryModal'
import EmptyState from '@components/common/EmptyState'

export default function ProgressPage() {
  const [batchId, setBatchId] = useState('')
  const [month, setMonth] = useState(String(currentMonth()))
  const [year] = useState(currentYear())
  const [viewMode, setViewMode] = useState('table')
  const [facultyAI, { open: openFacultyAI, close: closeFacultyAI }] = useDisclosure()
  const [studentAI, { open: openStudentAI, close: closeStudentAI }] = useDisclosure()
  const [selectedStudent, setSelectedStudent] = useState(null)

  function handleStudentAI(student) {
    setSelectedStudent(student)
    openStudentAI()
  }

  const batchOptions = useBatchOptions()

  const { data: students = [], isLoading } = useProgressData({
    year,
    month: Number(month),
    batchId: batchId || null,
  })

  return (
    <Stack gap="md">
      {/* Header */}
      <Group justify="space-between" align="center">
        <Title order={3} c="brand">Progress</Title>

        <Group gap="xs" wrap="nowrap">
          {/* Card / Table toggle */}
          <Tooltip label={viewMode === 'card' ? 'Switch to Table view' : 'Switch to Card view'} withArrow>
            <ActionIcon
              size="lg"
              variant="light"
              color="brand"
              onClick={() => setViewMode((v) => (v === 'card' ? 'table' : 'card'))}
              aria-label="Toggle view mode"
            >
              {viewMode === 'card' ? <IconTable size={18} /> : <IconLayoutGrid size={18} />}
            </ActionIcon>
          </Tooltip>

          {/* Faculty Report */}
          <Button
            variant="light"
            color="violet"
            leftSection={<IconSparkles size={14} />}
            onClick={openFacultyAI}
            size="xs"
          >
            Faculty Report
          </Button>
        </Group>
      </Group>

      {/* Filters */}
      <Group grow gap="xs">
        <Select
          data={batchOptions}
          value={batchId}
          onChange={(v) => setBatchId(v || '')}
          placeholder="All Batches"
          size="sm"
          clearable
        />
        <Select
          data={MONTHS}
          value={month}
          onChange={(v) => setMonth(v || String(currentMonth()))}
          size="sm"
        />
      </Group>

      {/* Content */}
      {isLoading ? (
        <Text c="dimmed" ta="center" py="md">Loading progress data...</Text>
      ) : students.length === 0 ? (
        <EmptyState message="No attendance data for this selection." />
      ) : viewMode === 'card' ? (
        <SimpleGrid cols={1} spacing="xs">
          {students.map((s) => (
            <ProgressCard key={s.id} student={s} month={month} />
          ))}
        </SimpleGrid>
      ) : (
        <Table.ScrollContainer minWidth={500}>
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Student</Table.Th>
                <Table.Th>Attendance</Table.Th>
                <Table.Th>Foot</Table.Th>
                <Table.Th>Expr</Table.Th>
                <Table.Th>Post</Table.Th>
                <Table.Th></Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {students.map((s) => {
                const color = s.attendancePct >= 75 ? 'green' : s.attendancePct >= 50 ? 'orange' : 'red'
                return (
                  <Table.Tr key={s.id}>
                    <Table.Td fw={500} style={{ maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {s.name}
                    </Table.Td>
                    <Table.Td>
                      <Badge color={color} variant="light" size="sm">{s.attendancePct}%</Badge>
                    </Table.Td>
                    <Table.Td>{s.avgFootwork ?? '—'}</Table.Td>
                    <Table.Td>{s.avgExpressions ?? '—'}</Table.Td>
                    <Table.Td>{s.avgPostures ?? '—'}</Table.Td>
                    <Table.Td>
                      <Tooltip label="Generate AI Summary" withArrow>
                        <ActionIcon
                          size="sm"
                          variant="light"
                          color="brand"
                          onClick={() => handleStudentAI(s)}
                        >
                          <IconSparkles size={13} />
                        </ActionIcon>
                      </Tooltip>
                    </Table.Td>
                  </Table.Tr>
                )
              })}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      )}

      <AISummaryModal opened={facultyAI}  onClose={closeFacultyAI} type="faculty" />
      <AISummaryModal opened={studentAI}  onClose={closeStudentAI} type="student" student={selectedStudent} month={month} />
    </Stack>
  )
}
