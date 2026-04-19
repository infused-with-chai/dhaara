import { Table, Badge, ActionIcon, Text } from '@mantine/core'
import { IconEdit } from '@tabler/icons-react'
import { useDisclosure } from '@mantine/hooks'
import { useState } from 'react'
import { formatDate } from '@utils/dateUtils'
import StudentForm from './StudentForm'
import EmptyState from '@components/common/EmptyState'

function EditRow({ student }) {
  const [opened, { open, close }] = useDisclosure()
  return (
    <>
      <ActionIcon variant="light" onClick={open} size="sm">
        <IconEdit size={14} />
      </ActionIcon>
      <StudentForm opened={opened} onClose={close} student={student} />
    </>
  )
}

export default function StudentTable({ students }) {
  if (!students?.length) return <EmptyState message="No students found." />

  return (
    <Table.ScrollContainer minWidth={700}>
      <Table striped highlightOnHover>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Name</Table.Th>
            <Table.Th>Parent</Table.Th>
            <Table.Th>Phone</Table.Th>
            <Table.Th>Email</Table.Th>
            <Table.Th>Batch</Table.Th>
            <Table.Th>Joined</Table.Th>
            <Table.Th>Status</Table.Th>
            <Table.Th>Fees/mo</Table.Th>
            <Table.Th></Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {students.map((s) => (
            <Table.Tr key={s.id}>
              <Table.Td fw={500}>{s.name}</Table.Td>
              <Table.Td>{s.parent_name || '—'}</Table.Td>
              <Table.Td>{s.phone || '—'}</Table.Td>
              <Table.Td>{s.email || '—'}</Table.Td>
              <Table.Td>
                {s.batches?.name ? (
                  <Badge variant="dot" size="sm">{s.batches.name}</Badge>
                ) : '—'}
              </Table.Td>
              <Table.Td><Text size="sm">{formatDate(s.joining_date)}</Text></Table.Td>
              <Table.Td>
                <Badge color={s.is_active ? 'green' : 'gray'} variant="light" size="sm">
                  {s.is_active ? 'Active' : 'Inactive'}
                </Badge>
              </Table.Td>
              <Table.Td>₹{s.fees_amount?.toLocaleString()}</Table.Td>
              <Table.Td><EditRow student={s} /></Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Table.ScrollContainer>
  )
}
