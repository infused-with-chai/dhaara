import { Center, Stack, Text, ThemeIcon } from '@mantine/core'
import { IconMoodEmpty } from '@tabler/icons-react'

export default function EmptyState({ message = 'No data found' }) {
  return (
    <Center py="xl">
      <Stack align="center" gap="xs">
        <ThemeIcon size="xl" variant="light" color="gray">
          <IconMoodEmpty size={24} />
        </ThemeIcon>
        <Text c="dimmed" size="sm">
          {message}
        </Text>
      </Stack>
    </Center>
  )
}
