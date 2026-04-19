import {
  Modal, Stack, Text, Slider, Button, Group, Divider, Badge, TextInput,
} from '@mantine/core'
import { useState, useEffect } from 'react'
import { useUpsertAttendance } from '@hooks/useAttendance'
import { toDBDate } from '@utils/dateUtils'
import { notifications } from '@mantine/notifications'
import dayjs from 'dayjs'

const MARKS = [
  { value: 1, label: '1' },
  { value: 2, label: '2' },
  { value: 3, label: '3' },
  { value: 4, label: '4' },
  { value: 5, label: '5' },
]

function RatingSlider({ label, value, onChange }) {
  return (
    <Stack gap={6}>
      <Group justify="space-between">
        <Text size="sm" fw={600}>{label}</Text>
        <Badge color="brand" variant="light" size="sm">{value} / 5</Badge>
      </Group>
      <Slider
        value={value}
        onChange={onChange}
        min={1}
        max={5}
        step={1}
        marks={MARKS}
        color="brand"
        size="md"
        mb={10}
      />
    </Stack>
  )
}

export default function AttendanceModal({ opened, onClose, student, date, existingRecord }) {
  const upsert = useUpsertAttendance()
  const [footwork,    setFootwork]    = useState(3)
  const [expressions, setExpressions] = useState(3)
  const [postures,    setPostures]    = useState(3)
  const [notes,       setNotes]       = useState('')

  useEffect(() => {
    if (opened) {
      setFootwork(existingRecord?.footwork       ?? 3)
      setExpressions(existingRecord?.expressions ?? 3)
      setPostures(existingRecord?.postures       ?? 3)
      setNotes(existingRecord?.notes             ?? '')
    }
  }, [opened, existingRecord])

  async function handleSave() {
    try {
      await upsert.mutateAsync({
        student_id:  student.id,
        date:        toDBDate(date),
        is_present:  true,
        footwork,
        expressions,
        postures,
        notes:       notes.trim() || null,
      })
      notifications.show({ message: 'Ratings saved', color: 'green' })
      onClose()
    } catch {
      notifications.show({ message: 'Failed to save ratings', color: 'red' })
    }
  }

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        <Stack gap={2}>
          <Text fw={700}>{student?.name}</Text>
          <Text size="xs" c="dimmed">{dayjs(date).format('dddd, DD MMM YYYY')}</Text>
        </Stack>
      }
      size="sm"
      centered
    >
      <Stack gap="lg">
        <Divider label="Performance Ratings" labelPosition="center" />
        <RatingSlider label="Footwork"    value={footwork}    onChange={setFootwork}    />
        <RatingSlider label="Expressions" value={expressions} onChange={setExpressions} />
        <RatingSlider label="Postures"    value={postures}    onChange={setPostures}    />

        <Divider label="3-Word Feedback (optional)" labelPosition="center" />
        <TextInput
          placeholder="e.g. great footwork today"
          description="Keep it short — 3 words"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          maxLength={40}
        />

        <Group justify="flex-end">
          <Button variant="default" onClick={onClose} size="sm">Cancel</Button>
          <Button onClick={handleSave} loading={upsert.isPending} size="sm">Save Ratings</Button>
        </Group>
      </Stack>
    </Modal>
  )
}
