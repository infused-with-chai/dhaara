import {
  Stack, Title, Group, Select, TextInput,
  Badge, Button, SimpleGrid, Text, ActionIcon, Tooltip, Collapse,
} from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import {
  IconPlus, IconSearch, IconLayoutGrid, IconTable,
  IconUserCheck, IconUserOff, IconUpload,
} from '@tabler/icons-react'
import { useState, useMemo } from 'react'

import { useStudents } from '@hooks/useStudents'
import { useBatchOptions } from '@hooks/useBatches'
import StudentCard from '@components/students/StudentCard'
import StudentTable from '@components/students/StudentTable'
import StudentForm from '@components/students/StudentForm'
import BulkUpload from '@components/students/BulkUpload'
import EmptyState from '@components/common/EmptyState'

export default function StudentsPage() {
  const [isActive, setIsActive] = useState(true)
  const [batchId, setBatchId] = useState('')
  const [search, setSearch] = useState('')
  const [viewMode, setViewMode] = useState('card')
  const [addOpened, { open, close }] = useDisclosure()
  const [uploadOpen, { toggle: toggleUpload }] = useDisclosure(false)

  const batchOptions = useBatchOptions()
  const { data: students = [], isLoading } = useStudents({ isActive, batchId: batchId || null })

  const filtered = useMemo(() => {
    if (!search.trim()) return students
    const q = search.toLowerCase()
    return students.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.parent_name || '').toLowerCase().includes(q) ||
        (s.phone || '').includes(q)
    )
  }, [students, search])

  return (
    <Stack gap="md">
      {/* Header row */}
      <Group justify="space-between" align="center">
        <Group gap="xs" align="center">
          <Title order={3} c="brand">Students</Title>
          <Badge variant="outline" color="gray" size="sm">
            {filtered.length}
          </Badge>
        </Group>

        <Group gap="xs" wrap="nowrap">
          {/* Active / Inactive toggle */}
          <Tooltip label={isActive ? 'Showing Active — tap for Inactive' : 'Showing Inactive — tap for Active'} withArrow>
            <ActionIcon
              size="lg"
              variant={isActive ? 'filled' : 'light'}
              color={isActive ? 'brand' : 'gray'}
              onClick={() => setIsActive((v) => !v)}
              aria-label="Toggle active/inactive"
            >
              {isActive ? <IconUserCheck size={18} /> : <IconUserOff size={18} />}
            </ActionIcon>
          </Tooltip>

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

          {/* Bulk upload toggle */}
          <Tooltip label="Bulk Upload CSV" withArrow>
            <ActionIcon
              size="lg"
              variant={uploadOpen ? 'filled' : 'light'}
              color="brand"
              onClick={toggleUpload}
              aria-label="Bulk upload"
            >
              <IconUpload size={18} />
            </ActionIcon>
          </Tooltip>

          <Button leftSection={<IconPlus size={16} />} onClick={open} size="sm">
            Add
          </Button>
        </Group>
      </Group>

      {/* Filters */}
      <Group gap="xs">
        <Select
          data={batchOptions}
          value={batchId}
          onChange={(v) => setBatchId(v || '')}
          placeholder="All Batches"
          size="sm"
          clearable
          style={{ flex: 1 }}
        />
        <TextInput
          placeholder="Search..."
          leftSection={<IconSearch size={14} />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          size="sm"
          style={{ flex: 1 }}
        />
      </Group>

      {/* Bulk Upload — collapsible */}
      <Collapse in={uploadOpen}>
        <BulkUpload />
      </Collapse>

      {/* Student List */}
      {isLoading ? (
        <Text c="dimmed" ta="center" py="md">Loading...</Text>
      ) : filtered.length === 0 ? (
        <EmptyState message="No students match your filters." />
      ) : viewMode === 'card' ? (
        <SimpleGrid cols={1} spacing="xs">
          {filtered.map((s) => (
            <StudentCard key={s.id} student={s} />
          ))}
        </SimpleGrid>
      ) : (
        <StudentTable students={filtered} />
      )}

      <StudentForm opened={addOpened} onClose={close} />
    </Stack>
  )
}
