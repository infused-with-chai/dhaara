import { Group, NumberInput, Text, Button, Badge, Collapse, UnstyledButton } from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import { IconChevronDown, IconChevronUp, IconCalendar } from '@tabler/icons-react'
import { useState, useEffect } from 'react'
import { useFeeSettings, useUpdateFeeSettings } from '@hooks/useFees'
import { notifications } from '@mantine/notifications'

export default function DueSettings() {
  const { data: settings } = useFeeSettings()
  const update = useUpdateFeeSettings()
  const [opened, { toggle }] = useDisclosure(false)
  const [fixedDay, setFixedDay] = useState(10)

  useEffect(() => {
    if (settings?.fixed_day) setFixedDay(settings.fixed_day)
  }, [settings])

  async function handleSave() {
    try {
      await update.mutateAsync({ due_type: 'fixed_day', fixed_day: fixedDay, one_time_date: null })
      notifications.show({ message: 'Due date saved', color: 'green' })
      toggle()
    } catch {
      notifications.show({ message: 'Failed to save', color: 'red' })
    }
  }

  const dayLabel = settings?.fixed_day ? `${settings.fixed_day}th of every month` : '—'

  return (
    <div>
      {/* Collapsed bar */}
      <UnstyledButton
        onClick={toggle}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: '#faf7f2',
          border: '1px solid #c8d8c8',
          borderRadius: opened ? '8px 8px 0 0' : '8px',
          padding: '9px 14px',
        }}
      >
        <Group gap="xs" wrap="nowrap">
          <IconCalendar size={16} color="#2d6a2d" />
          <Text fw={700} size="sm">Fee Due Date</Text>
          <Badge color="green" variant="light" size="sm" radius="xl">
            {dayLabel}
          </Badge>
        </Group>
        {opened
          ? <IconChevronUp size={16} color="#666" />
          : <IconChevronDown size={16} color="#666" />
        }
      </UnstyledButton>

      {/* Expanded panel */}
      <Collapse in={opened}>
        <div style={{
          background: '#faf7f2',
          border: '1px solid #c8d8c8',
          borderTop: 'none',
          borderRadius: '0 0 8px 8px',
          padding: '10px 14px',
        }}>
          <Group gap="sm" align="flex-end">
            <NumberInput
              label="Day of month"
              value={fixedDay}
              onChange={setFixedDay}
              min={1}
              max={31}
              size="sm"
              style={{ width: 120 }}
            />
            <Button size="sm" onClick={handleSave} loading={update.isPending} mb={1}>
              Save
            </Button>
          </Group>
        </div>
      </Collapse>
    </div>
  )
}
