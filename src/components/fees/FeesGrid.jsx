import { Table, Badge, Text, ActionIcon, Tooltip, Group, Skeleton } from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import { IconBell } from '@tabler/icons-react'
import { useState, useRef, useEffect } from 'react'
import { MONTH_LABELS, FEE_STATUS_COLORS } from '@/constants'
import FeeModal from './FeeModal'
import { useFeeSettings } from '@hooks/useFees'
import { showReminderButton, getDueDate, buildWhatsAppReminder } from '@utils/feeUtils'
import { notifications } from '@mantine/notifications'
import dayjs from 'dayjs'

function FeeCell({ fee, student, year, month }) {
  const [opened, { open, close }] = useDisclosure()

  const color = fee ? FEE_STATUS_COLORS[fee.status] : 'gray'
  const label = fee
    ? fee.status === 'paid'
      ? dayjs(fee.paid_date).format('DD MMM')
      : fee.status.charAt(0).toUpperCase() + fee.status.slice(1)
    : '—'

  return (
    <>
      <Badge
        color={color}
        variant={fee?.status === 'paid' ? 'filled' : 'light'}
        style={{ cursor: 'pointer' }}
        onClick={open}
      >
        {label}
      </Badge>
      {opened && (
        <FeeModal
          opened={opened}
          onClose={close}
          student={student}
          year={year}
          month={month}
          existingFee={fee}
        />
      )}
    </>
  )
}

export default function FeesGrid({ students, fees, year, isLoading }) {
  const { data: feeSettings } = useFeeSettings()
  const scrollRef = useRef(null)
  const currentMonth = new Date().getMonth() + 1  // 1–12
  const currentYear = new Date().getFullYear()

  // Show only up to current month for the current year; all 12 for past years
  const visibleMonthCount =
    Number(year) === currentYear ? currentMonth : 12
  const visibleLabels = MONTH_LABELS.slice(0, visibleMonthCount)

  // Auto-scroll so the current month column is in view.
  // Depends on isLoading so it re-runs once data arrives and the div is mounted.
  useEffect(() => {
    if (!scrollRef.current || isLoading) return
    // Name col ~160px, each month col ~100px.
    // Scroll so the last two visible months (prev + current) are in view.
    const nameColWidth = 160
    const monthColWidth = 100
    const targetScroll = nameColWidth + (visibleMonthCount - 2) * monthColWidth
    scrollRef.current.scrollLeft = Math.max(0, targetScroll)
  }, [year, visibleMonthCount, isLoading])

  const feeMap = {}
  for (const f of fees || []) {
    feeMap[`${f.student_id}-${f.month}`] = f
  }

  function handleReminder(student, month) {
    const dueDate = getDueDate(feeSettings, year, month)
    const text = buildWhatsAppReminder(student.name, student.fees_amount, dueDate)
    navigator.clipboard.writeText(text).then(() => {
      notifications.show({ message: 'Reminder copied to clipboard!', color: 'teal' })
    })
  }

  if (isLoading) {
    return (
      <div style={{ overflowX: 'auto' }}>
        <Table style={{ minWidth: 400 }}>
          <Table.Tbody>
            {Array.from({ length: 5 }).map((_, i) => (
              <Table.Tr key={i}>
                {Array.from({ length: visibleMonthCount + 1 }).map((__, j) => (
                  <Table.Td key={j}><Skeleton h={20} /></Table.Td>
                ))}
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </div>
    )
  }

  if (!students?.length) {
    return <Text c="dimmed" ta="center" py="xl">No students found.</Text>
  }

  return (
    <div ref={scrollRef} style={{ overflowX: 'auto', overflowY: 'visible' }}>
      <Table striped highlightOnHover withColumnBorders style={{ minWidth: 300 }}>
        <Table.Thead>
          <Table.Tr>
            <Table.Th className="fees-sticky-col" style={{ minWidth: 160 }}>Student</Table.Th>
            {visibleLabels.map((m, idx) => {
              const monthNum = idx + 1
              const isCurrent = Number(year) === currentYear && monthNum === currentMonth
              return (
                <Table.Th
                  key={m}
                  ta="center"
                  style={{
                    minWidth: 100,
                    color: isCurrent ? 'var(--mantine-color-green-8)' : undefined,
                    background: isCurrent ? 'var(--mantine-color-green-0)' : undefined,
                    fontWeight: isCurrent ? 800 : undefined,
                  }}
                >
                  <Group gap={4} justify="center" wrap="nowrap">
                    {m}
                    {isCurrent && (
                      <Badge size="xs" color="green" radius="xl" variant="filled">now</Badge>
                    )}
                  </Group>
                </Table.Th>
              )
            })}
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {students.map((student) => (
            <Table.Tr key={student.id}>
              <Table.Td fw={500} className="fees-sticky-col">{student.name}</Table.Td>
              {visibleLabels.map((_, idx) => {
                const month = idx + 1
                const fee = feeMap[`${student.id}-${month}`]
                const isCurrent = Number(year) === currentYear && month === currentMonth
                const showReminder =
                  Number(year) === currentYear &&
                  month <= currentMonth &&
                  fee?.status !== 'paid' &&
                  showReminderButton(feeSettings, year, month)

                return (
                  <Table.Td
                    key={month}
                    ta="center"
                    style={isCurrent ? { background: 'var(--mantine-color-green-0)' } : undefined}
                  >
                    <Group gap={4} justify="center" wrap="nowrap">
                      <FeeCell fee={fee} student={student} year={year} month={month} />
                      {showReminder && (
                        <Tooltip label="Copy WhatsApp reminder">
                          <ActionIcon
                            size="xs"
                            color="orange"
                            variant="light"
                            onClick={() => handleReminder(student, month)}
                          >
                            <IconBell size={12} />
                          </ActionIcon>
                        </Tooltip>
                      )}
                    </Group>
                  </Table.Td>
                )
              })}
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </div>
  )
}
