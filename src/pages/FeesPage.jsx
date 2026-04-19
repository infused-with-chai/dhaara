import { Stack, Title, Group, Select } from '@mantine/core'
import { useState } from 'react'

import { useFeesForYear } from '@hooks/useFees'
import { useBatchOptions } from '@hooks/useBatches'
import { currentYear } from '@utils/dateUtils'
import FeesGrid from '@components/fees/FeesGrid'
import DueSettings from '@components/fees/DueSettings'

export default function FeesPage() {
  const [year, setYear] = useState(String(currentYear()))
  const [batchId, setBatchId] = useState('')

  const batchOptions = useBatchOptions()
  const { data: feeData, isLoading } = useFeesForYear({
    year,
    batchId: batchId || null,
  })

  const yearOptions = Array.from({ length: 4 }, (_, i) => {
    const y = currentYear() - i
    return { value: String(y), label: String(y) }
  })

  return (
    <Stack gap="md">
      <Title order={3} c="brand">Fees</Title>

      <DueSettings />

      <Group grow gap="xs">
        <Select
          label="Year"
          data={yearOptions}
          value={year}
          onChange={(v) => setYear(v || String(currentYear()))}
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

      <FeesGrid
        students={feeData?.students || []}
        fees={feeData?.fees || []}
        year={year}
        isLoading={isLoading}
      />
    </Stack>
  )
}
