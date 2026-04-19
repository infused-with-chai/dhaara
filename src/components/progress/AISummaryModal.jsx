import {
  Modal, Stack, Select, Button, Text, Group, Loader,
  ScrollArea, Paper, Divider, Badge, SimpleGrid, Progress,
} from '@mantine/core'
import { useState, useEffect } from 'react'
import { IconSparkles, IconUsers, IconCalendar } from '@tabler/icons-react'
import { MONTHS } from '@/constants'
import { generateSummary } from '@services/aiService'
import { notifications } from '@mantine/notifications'
import CopyButton from '@components/common/CopyButton'
import { useBatchOptions, useBatches } from '@hooks/useBatches'
import { useProgressData } from '@hooks/useProgress'
import { currentYear, currentMonth } from '@utils/dateUtils'

export default function AISummaryModal({ opened, onClose, type, student, month: monthProp }) {
  const [month, setMonth] = useState(String(currentMonth()))
  const [batchId, setBatchId] = useState('')
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => { if (opened) setText('') }, [opened])

  const batchOptions = useBatchOptions()
  const { data: batches = [] } = useBatches()
  const year = currentYear()

  const { data: students = [], isFetching: dataLoading } = useProgressData({
    year,
    month: Number(month),
    batchId: type === 'faculty' ? null : (batchId || null),
  })

  const effectiveMonth = type === 'student' ? (monthProp || String(currentMonth())) : month
  const monthLabel = MONTHS.find((m) => m.value === effectiveMonth)?.label || effectiveMonth
  const selectedBatch = batches.find((b) => b.id === batchId)

  const titles = {
    batch: '✨ Batch Progress Summary',
    faculty: '✨ Faculty Monthly Report',
    student: '✨ Student Progress Summary',
  }

  const totalStudents = students.length
  const avgAtt = totalStudents
    ? Math.round(students.reduce((s, x) => s + x.attendancePct, 0) / totalStudents)
    : 0
  const lowAtt = students.filter((s) => s.attendancePct < 60).length

  async function handleGenerate() {
    if (type === 'student' ? !student : !students.length) {
      notifications.show({ message: 'No attendance data for this selection', color: 'orange' })
      return
    }
    setLoading(true)
    setText('')
    try {
      const ctx = buildContext()
      await generateSummary({ type, context: ctx, onChunk: setText })
    } catch (err) {
      notifications.show({ message: err.message || 'AI generation failed', color: 'red' })
    } finally {
      setLoading(false)
    }
  }

  function buildContext() {
    const monthStr = `${monthLabel} ${year}`

    if (type === 'student') {
      const sessionNotes = (student.records || [])
        .filter((r) => r.notes)
        .map((r) => r.notes)
        .join('; ')
      return {
        name: student.name,
        month: monthStr,
        attendancePct: student.attendancePct,
        footwork: student.avgFootwork,
        expressions: student.avgExpressions,
        postures: student.avgPostures,
        notes: sessionNotes || null,
      }
    }

    if (type === 'batch') {
      const topPerformers = students
        .filter((s) => s.attendancePct >= 80)
        .map((s) => s.name)
      const needsAttention = students
        .filter((s) => s.attendancePct < 60)
        .map((s) => s.name)

      return {
        batchName: selectedBatch?.name || 'All Batches',
        month: monthStr,
        totalStudents,
        avgAttendance: avgAtt,
        topPerformers,
        needsAttention,
        students: students.map((s) => ({
          name: s.name,
          attendancePct: s.attendancePct,
          footwork: s.avgFootwork,
          expressions: s.avgExpressions,
          postures: s.avgPostures,
        })),
      }
    }

    if (type === 'faculty') {
      const batchStats = batches.map((b) => {
        const bStudents = students.filter((s) => s.batch_id === b.id)
        if (!bStudents.length) return null
        const bAvgAtt = Math.round(
          bStudents.reduce((s, x) => s + x.attendancePct, 0) / bStudents.length
        )
        const withRatings = bStudents.filter((s) => s.avgFootwork != null)
        const avgRating = (field) =>
          withRatings.length
            ? Math.round((withRatings.reduce((s, x) => s + (x[field] || 0), 0) / withRatings.length) * 10) / 10
            : null
        return {
          name: b.name,
          timing: b.timing,
          studentCount: bStudents.length,
          avgAttendance: bAvgAtt,
          avgFootwork: avgRating('avgFootwork'),
          avgExpressions: avgRating('avgExpressions'),
          avgPostures: avgRating('avgPostures'),
        }
      }).filter(Boolean)

      const topPerformers = students
        .filter((s) => s.attendancePct >= 85)
        .sort((a, b) => b.attendancePct - a.attendancePct)
        .slice(0, 5)
        .map((s) => ({ name: s.name, attendance: s.attendancePct }))

      const needsAttention = students
        .filter((s) => s.attendancePct < 60)
        .map((s) => ({ name: s.name, attendance: s.attendancePct }))

      return {
        month: monthStr,
        totalStudents,
        avgAttendance: avgAtt,
        batches: batchStats,
        topPerformers,
        needsAttention,
      }
    }
  }

  return (
    <Modal opened={opened} onClose={onClose} title={titles[type]} size="lg">
      <Stack gap="sm">

        {type === 'student' ? (
          <Stack gap="sm">
            <Group justify="space-between" align="center" wrap="nowrap">
              <Stack gap={2}>
                <Text fw={600}>{student?.name}</Text>
                <Text size="xs" c="dimmed">{monthLabel} {year}</Text>
              </Stack>
              <Group gap="xs">
                {student && (
                  <Badge
                    color={student.attendancePct >= 75 ? 'green' : student.attendancePct >= 50 ? 'orange' : 'red'}
                    variant="light"
                  >
                    {student.attendancePct}%
                  </Badge>
                )}
                <Button
                  onClick={handleGenerate}
                  loading={loading}
                  leftSection={<IconSparkles size={14} />}
                  size="sm"
                >
                  Generate
                </Button>
              </Group>
            </Group>

            {student && (
              <Paper withBorder p="sm" radius="md" bg="gray.0">
                <Stack gap="xs">
                  <Text size="xs" fw={600} c="dimmed" tt="uppercase">Ratings this month</Text>
                  {[
                    { label: 'Footwork', value: student.avgFootwork },
                    { label: 'Expressions', value: student.avgExpressions },
                    { label: 'Postures', value: student.avgPostures },
                  ].map(({ label, value }) => (
                    <Stack key={label} gap={3}>
                      <Group justify="space-between">
                        <Text size="xs">{label}</Text>
                        <Text size="xs" c="dimmed">{value != null ? `${value}/5` : 'N/A'}</Text>
                      </Group>
                      <Progress value={value != null ? (value / 5) * 100 : 0} size="xs" color="brand" radius="xl" />
                    </Stack>
                  ))}

                  {(() => {
                    const notes = (student.records || []).filter((r) => r.notes)
                    if (!notes.length) return null
                    return (
                      <>
                        <Divider mt={4} />
                        <Text size="xs" fw={600} c="dimmed" tt="uppercase">Session comments</Text>
                        {notes.map((r) => (
                          <Group key={r.date} gap="xs" align="flex-start" wrap="nowrap">
                            <Text size="xs" c="dimmed" style={{ whiteSpace: 'nowrap' }}>
                              {new Date(r.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                            </Text>
                            <Text size="xs">{r.notes}</Text>
                          </Group>
                        ))}
                      </>
                    )
                  })()}
                </Stack>
              </Paper>
            )}
          </Stack>
        ) : (
          <>
            {/* Selectors */}
            <Group gap="sm" wrap="wrap">
              <Select
                label="Month"
                data={MONTHS}
                value={month}
                onChange={(v) => { setMonth(v || String(currentMonth())); setText('') }}
                w={150}
                size="sm"
                leftSection={<IconCalendar size={14} />}
              />
              {type === 'batch' && (
                <Select
                  label="Batch"
                  data={batchOptions}
                  value={batchId}
                  onChange={(v) => { setBatchId(v || ''); setText('') }}
                  w={180}
                  size="sm"
                  clearable
                  placeholder="All Batches"
                />
              )}
              <Button
                mt="auto"
                onClick={handleGenerate}
                loading={loading}
                disabled={dataLoading}
                leftSection={<IconSparkles size={14} />}
              >
                Generate
              </Button>
            </Group>

            {/* Data snapshot */}
            {dataLoading ? (
              <Group gap="xs" py="xs">
                <Loader size="xs" />
                <Text size="sm" c="dimmed">Loading data…</Text>
              </Group>
            ) : students.length > 0 ? (
              <SimpleGrid cols={3} spacing="xs">
                <Paper withBorder p="xs" radius="md" ta="center">
                  <Group gap={4} justify="center" mb={2}>
                    <IconUsers size={13} color="gray" />
                    <Text size="xs" c="dimmed">Students</Text>
                  </Group>
                  <Text fw={700} size="sm">{totalStudents}</Text>
                </Paper>
                <Paper withBorder p="xs" radius="md" ta="center">
                  <Text size="xs" c="dimmed" mb={2}>Avg Attendance</Text>
                  <Badge color={avgAtt >= 75 ? 'green' : avgAtt >= 50 ? 'orange' : 'red'} variant="light">
                    {avgAtt}%
                  </Badge>
                </Paper>
                <Paper withBorder p="xs" radius="md" ta="center">
                  <Text size="xs" c="dimmed" mb={2}>Need Attention</Text>
                  <Text fw={700} size="sm" c={lowAtt > 0 ? 'red' : 'green'}>{lowAtt}</Text>
                </Paper>
              </SimpleGrid>
            ) : (
              <Text size="sm" c="dimmed" ta="center" py="xs">
                No attendance data for {monthLabel}. Try a different month.
              </Text>
            )}
          </>
        )}

        {/* Generated text */}
        {(loading || text) && (
          <>
            <Divider />
            <Paper withBorder p="sm" radius="md" bg="gray.0">
              <ScrollArea h={260}>
                {loading && !text && (
                  <Group gap="xs">
                    <Loader size="xs" />
                    <Text size="sm" c="dimmed">Writing summary…</Text>
                  </Group>
                )}
                <Text size="sm" style={{ whiteSpace: 'pre-wrap' }}>{text}</Text>
              </ScrollArea>
            </Paper>
            {text && (
              <Group justify="flex-end" gap="xs">
                <CopyButton value={text} label="Copy for WhatsApp" />
                <Text size="xs" c="dimmed">Ready to paste into WhatsApp</Text>
              </Group>
            )}
          </>
        )}
      </Stack>
    </Modal>
  )
}
