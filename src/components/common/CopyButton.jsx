import { CopyButton as MantineCopyButton, ActionIcon, Tooltip } from '@mantine/core'
import { IconCopy, IconCheck } from '@tabler/icons-react'

export default function CopyButton({ value, label = 'Copy' }) {
  return (
    <MantineCopyButton value={value} timeout={2000}>
      {({ copied, copy }) => (
        <Tooltip label={copied ? 'Copied!' : label} withArrow>
          <ActionIcon
            color={copied ? 'teal' : 'gray'}
            variant="light"
            onClick={copy}
          >
            {copied ? <IconCheck size={16} /> : <IconCopy size={16} />}
          </ActionIcon>
        </Tooltip>
      )}
    </MantineCopyButton>
  )
}
