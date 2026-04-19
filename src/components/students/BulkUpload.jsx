import { Paper, Text, Stack, Button, List } from '@mantine/core'
import { Dropzone } from '@mantine/dropzone'
import { IconUpload, IconFileText, IconX } from '@tabler/icons-react'
import { useState } from 'react'
import { parseCSV, mapCSVToStudents } from '@utils/excelUtils'
import { useBatches } from '@hooks/useBatches'
import { useBulkInsertStudents } from '@hooks/useStudents'
import { notifications } from '@mantine/notifications'

export default function BulkUpload() {
  const [preview, setPreview] = useState([])
  const [file, setFile] = useState(null)
  const { data: batches = [] } = useBatches()
  const bulkInsert = useBulkInsertStudents()

  async function handleDrop(files) {
    const f = files[0]
    setFile(f)
    try {
      const rows = await parseCSV(f)
      const students = mapCSVToStudents(rows, batches)
      setPreview(students)
    } catch {
      notifications.show({ message: 'Failed to parse file', color: 'red' })
    }
  }

  async function handleImport() {
    try {
      await bulkInsert.mutateAsync(preview)
      notifications.show({ message: `${preview.length} students imported!`, color: 'green' })
      setPreview([])
      setFile(null)
    } catch (err) {
      notifications.show({ message: err.message || 'Import failed', color: 'red' })
    }
  }

  return (
    <Paper withBorder p="md" radius="md">
      <Stack gap="sm">
        <Text fw={600} size="sm">Bulk Upload Students (CSV)</Text>
        <Text size="xs" c="dimmed">
          Columns: name, parent_name, phone, batch_name, fees_amount
        </Text>
        <Dropzone
          onDrop={handleDrop}
          accept={['text/csv', 'application/vnd.ms-excel']}
          maxFiles={1}
        >
          <Stack align="center" gap="xs" py="md">
            <Dropzone.Accept><IconUpload size={24} color="green" /></Dropzone.Accept>
            <Dropzone.Reject><IconX size={24} color="red" /></Dropzone.Reject>
            <Dropzone.Idle><IconFileText size={24} /></Dropzone.Idle>
            <Text size="sm" c="dimmed">
              {file ? file.name : 'Drop CSV here or click to select'}
            </Text>
          </Stack>
        </Dropzone>

        {preview.length > 0 && (
          <>
            <Text size="sm" fw={500}>{preview.length} students ready to import:</Text>
            <List size="sm" spacing="xs">
              {preview.slice(0, 5).map((s, i) => (
                <List.Item key={i}>{s.name} — {s.phone || 'no phone'}</List.Item>
              ))}
              {preview.length > 5 && <List.Item>...and {preview.length - 5} more</List.Item>}
            </List>
            <Button onClick={handleImport} loading={bulkInsert.isPending}>
              Import {preview.length} Students
            </Button>
          </>
        )}
      </Stack>
    </Paper>
  )
}
