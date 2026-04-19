import {
  Modal, Stack, TextInput, NumberInput, Select, Button, Group,
} from '@mantine/core'
import { DateInput } from '@mantine/dates'
import { useState, useEffect } from 'react'
import { useBatches } from '@hooks/useBatches'
import { useAddStudent, useUpdateStudent } from '@hooks/useStudents'
import { notifications } from '@mantine/notifications'

export default function StudentForm({ opened, onClose, student }) {
  const isEdit = !!student
  const { data: batches = [] } = useBatches()
  const addStudent = useAddStudent()
  const updateStudent = useUpdateStudent()

  const [form, setForm] = useState({
    name: '',
    parent_name: '',
    phone: '',
    email: '',
    batch_id: null,
    fees_amount: 2000,
    joining_date: new Date(),
    is_active: true,
  })

  useEffect(() => {
    if (student) {
      setForm({
        name: student.name || '',
        parent_name: student.parent_name || '',
        phone: student.phone || '',
        email: student.email || '',
        batch_id: student.batch_id || null,
        fees_amount: student.fees_amount || 0,
        joining_date: student.joining_date ? new Date(student.joining_date) : new Date(),
        is_active: student.is_active ?? true,
      })
    } else {
      setForm({ name: '', parent_name: '', phone: '', email: '', batch_id: null, fees_amount: 2000, joining_date: new Date(), is_active: true })
    }
  }, [student, opened])

  const set = (field) => (val) => setForm((f) => ({ ...f, [field]: val }))

  const phoneDigits = form.phone.replace(/\D/g, '')
  const phoneError =
    phoneDigits.length > 0 && phoneDigits.length !== 10
      ? 'Phone number must be exactly 10 digits'
      : null

  function handlePhoneChange(e) {
    // Allow only digits, max 10
    const digits = e.target.value.replace(/\D/g, '').slice(0, 10)
    set('phone')(digits)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.name.trim()) return
    if (!form.batch_id || !form.joining_date) return
    if (!phoneDigits || phoneDigits.length !== 10) return

    const payload = {
      ...form,
      joining_date: form.joining_date?.toISOString().slice(0, 10),
    }

    try {
      if (isEdit) {
        await updateStudent.mutateAsync({ id: student.id, ...payload })
        notifications.show({ message: 'Student updated', color: 'green' })
      } else {
        await addStudent.mutateAsync(payload)
        notifications.show({ message: 'Student added', color: 'green' })
      }
      onClose()
    } catch (err) {
      notifications.show({ message: err.message || 'Failed to save', color: 'red' })
    }
  }

  const batchOptions = batches.map((b) => ({ value: b.id, label: b.name }))
  const loading = addStudent.isPending || updateStudent.isPending

  return (
    <Modal opened={opened} onClose={onClose} title={isEdit ? 'Edit Student' : 'Add New Student'} size="sm">
      <form onSubmit={handleSubmit}>
        <Stack gap="sm">
          <TextInput label="Student Name" value={form.name} onChange={(e) => set('name')(e.target.value)} required withAsterisk />
          <TextInput label="Parent Name" value={form.parent_name} onChange={(e) => set('parent_name')(e.target.value)} />
          <TextInput
            label="Phone Number"
            value={form.phone}
            onChange={handlePhoneChange}
            required
            withAsterisk
            maxLength={10}
            inputMode="numeric"
            placeholder="10-digit mobile number"
            error={phoneError}
          />
          <TextInput
            label="Email ID"
            value={form.email}
            onChange={(e) => set('email')(e.target.value)}
            placeholder="student@email.com"
            type="email"
          />
          <Select label="Batch" data={batchOptions} value={form.batch_id} onChange={set('batch_id')} placeholder="Select batch" required withAsterisk />
          <NumberInput label="Monthly Fees (₹)" value={form.fees_amount} onChange={set('fees_amount')} min={0} required withAsterisk />
          <DateInput label="Joining Date" value={form.joining_date} onChange={set('joining_date')} required withAsterisk />
          {isEdit && (
            <Select
              label="Status"
              value={form.is_active ? 'active' : 'inactive'}
              onChange={(v) => set('is_active')(v === 'active')}
              data={[{ value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }]}
            />
          )}
          <Group justify="flex-end" mt="sm">
            <Button variant="default" onClick={onClose}>Cancel</Button>
            <Button type="submit" loading={loading}>{isEdit ? 'Save Changes' : 'Add Student'}</Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  )
}
