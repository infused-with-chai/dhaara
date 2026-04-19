import { Modal, Stack, Select, Button, Group, Text } from '@mantine/core'
import { DateInput } from '@mantine/dates'
import { useState } from 'react'
import { useUpsertFee } from '@hooks/useFees'
import { notifications } from '@mantine/notifications'
import { MONTH_LABELS } from '@/constants'
import dayjs from 'dayjs'

export default function FeeModal({ opened, onClose, student, year, month, existingFee }) {
  const [status, setStatus] = useState(existingFee?.status || 'pending')
  const [paidDate, setPaidDate] = useState(
    existingFee?.paid_date ? new Date(existingFee.paid_date) : new Date()
  )
  const upsert = useUpsertFee()

  async function handleSave() {
    try {
      await upsert.mutateAsync({
        id: existingFee?.id,
        student_id: student.id,
        year: Number(year),
        month: Number(month),
        status,
        paid_date: status === 'paid' ? dayjs(paidDate).format('YYYY-MM-DD') : null,
        amount: student.fees_amount,
      })
      notifications.show({ message: 'Fee updated successfully', color: 'green' })
      onClose()
    } catch {
      notifications.show({ message: 'Failed to update fee', color: 'red' })
    }
  }

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        <Text fw={600}>
          {student?.name} — {MONTH_LABELS[month - 1]} {year}
        </Text>
      }
      size="sm"
    >
      <Stack gap="sm">
        <Select
          label="Payment Status"
          value={status}
          onChange={setStatus}
          data={[
            { value: 'pending', label: 'Pending' },
            { value: 'paid', label: 'Paid' },
            { value: 'waived', label: 'Waived' },
          ]}
        />
        {status === 'paid' && (
          <DateInput
            label="Date of Payment"
            value={paidDate}
            onChange={setPaidDate}
            placeholder="Pick date"
          />
        )}
        <Text size="sm" c="dimmed">
          Fee amount: ₹{student?.fees_amount?.toLocaleString()}
        </Text>
        <Group justify="flex-end" mt="sm">
          <Button variant="default" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave} loading={upsert.isPending}>Save</Button>
        </Group>
      </Stack>
    </Modal>
  )
}
