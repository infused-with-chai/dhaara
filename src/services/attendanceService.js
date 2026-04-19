import { supabase } from '@lib/supabase'
import dayjs from 'dayjs'

export async function getAttendanceForDate({ date, batchId = null }) {
  const dateStr = dayjs(date).format('YYYY-MM-DD')

  let studentQuery = supabase
    .from('students')
    .select('id, name, batch_id, batches(name)')
    .eq('is_active', true)
    .order('name')

  if (batchId) studentQuery = studentQuery.eq('batch_id', batchId)

  const { data: students, error: sErr } = await studentQuery
  if (sErr) throw sErr

  const studentIds = students.map((s) => s.id)
  if (studentIds.length === 0) return []

  const { data: records, error: aErr } = await supabase
    .from('attendance')
    .select('*')
    .eq('date', dateStr)
    .in('student_id', studentIds)

  if (aErr) throw aErr

  const recordMap = Object.fromEntries(records.map((r) => [r.student_id, r]))

  return students.map((s) => ({
    ...s,
    attendance: recordMap[s.id] || {
      student_id: s.id,
      date: dateStr,
      is_present: false,
      footwork: null,
      expressions: null,
      postures: null,
      notes: null,
    },
  }))
}

export async function upsertAttendance(record) {
  const { data, error } = await supabase
    .from('attendance')
    .upsert(record, { onConflict: 'student_id,date' })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function getAttendanceForMonth({ year, month, batchId = null }) {
  const start = dayjs(`${year}-${String(month).padStart(2, '0')}-01`).format('YYYY-MM-DD')
  const end = dayjs(start).endOf('month').format('YYYY-MM-DD')

  let query = supabase
    .from('attendance')
    .select('*, students(name, batch_id)')
    .gte('date', start)
    .lte('date', end)

  const { data, error } = await query
  if (error) throw error
  return data
}
