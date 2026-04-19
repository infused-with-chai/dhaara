import { Stack, Title, Group, Select } from '@mantine/core'
import { DatePickerInput } from '@mantine/dates'
import { useState } from 'react'

import { useAttendanceForDate } from '@hooks/useAttendance'
import { useBatchOptions } from '@hooks/useBatches'
import AttendanceTable from '@components/attendance/AttendanceTable'

export default function AttendancePage() {
  const [date, setDate] = useState(new Date())
  const [batchId, setBatchId] = useState('')

  const batchOptions = useBatchOptions()
  const { data: rows = [], isLoading } = useAttendanceForDate({
    date,
    batchId: batchId || null,
  })

  return (
    <Stack gap="md">
      <Title order={3} c="brand">Attendance</Title>

      <Group grow gap="xs">
        <DatePickerInput
          value={date}
          onChange={(d) => setDate(d || new Date())}
          placeholder="Select date"
          label="Date"
          size="sm"
        />
        <Select
          label="Batch"
          data={batchOptions}
          value={batchId}
          onChange={(v) => setBatchId(v || '')}
          size="sm"
          clearable
        />
      </Group>

      <AttendanceTable rows={rows} date={date} isLoading={isLoading} />
    </Stack>
  )
}
