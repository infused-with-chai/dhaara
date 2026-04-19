import {
  Card, Text, Badge, Group, Stack, Collapse, Button, Slider, Progress, ActionIcon,
} from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import { IconChevronDown, IconChevronUp, IconSparkles } from '@tabler/icons-react'
import AISummaryModal from './AISummaryModal'

function RatingSlider({ label, value }) {
  return (
    <Stack gap={4}>
      <Group justify="space-between">
        <Text size="xs" fw={500}>{label}</Text>
        <Text size="xs" c="dimmed">{value != null ? `${value}/5` : 'N/A'}</Text>
      </Group>
      <Slider
        value={value ?? 0}
        min={0}
        max={5}
        step={0.1}
        disabled
        color="brand"
        size="xs"
      />
    </Stack>
  )
}

export default function ProgressCard({ student, month }) {
  const [expanded, { toggle }] = useDisclosure()
  const [aiOpened, { open: openAI, close: closeAI }] = useDisclosure()

  const attColor =
    student.attendancePct >= 75 ? 'green' : student.attendancePct >= 50 ? 'orange' : 'red'

  return (
    <>
      <Card withBorder radius="md" p="md" style={{ backgroundColor: '#faf7f2' }}>
        <Group justify="space-between" align="center" mb="xs" wrap="nowrap">
          <Text fw={700} size="sm" truncate style={{ flex: 1 }}>{student.name}</Text>
          <Group gap="xs" wrap="nowrap">
            <Badge color={attColor} variant="light" size="sm">
              {student.attendancePct}%
            </Badge>
            <ActionIcon variant="subtle" color="gray" onClick={toggle} size="sm">
              {expanded ? <IconChevronUp size={14} /> : <IconChevronDown size={14} />}
            </ActionIcon>
          </Group>
        </Group>

        <Progress value={student.attendancePct} color={attColor} size="xs" radius="xl" mb={4} />
        <Text size="xs" c="dimmed">
          {student.presentCount} / {student.totalClasses} classes
        </Text>

        <Collapse in={expanded}>
          <Stack gap="sm" mt="md">
            <RatingSlider label="Footwork" value={student.avgFootwork} />
            <RatingSlider label="Expressions" value={student.avgExpressions} />
            <RatingSlider label="Postures" value={student.avgPostures} />
            <Button
              size="xs"
              variant="light"
              color="brand"
              leftSection={<IconSparkles size={12} />}
              onClick={openAI}
              fullWidth
            >
              Generate AI Summary
            </Button>
          </Stack>
        </Collapse>
      </Card>

      <AISummaryModal
        opened={aiOpened}
        onClose={closeAI}
        type="student"
        student={student}
        month={month}
      />
    </>
  )
}
