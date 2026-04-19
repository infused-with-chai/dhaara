import { supabase } from '@lib/supabase'

export async function getStudents({ isActive = true, batchId = null } = {}) {
  let query = supabase
    .from('students')
    .select('*, batches(id, name)')
    .eq('is_active', isActive)
    .order('name')

  if (batchId) query = query.eq('batch_id', batchId)

  const { data, error } = await query
  if (error) throw error
  return data
}

export async function addStudent(student) {
  const { data, error } = await supabase
    .from('students')
    .insert(student)
    .select('*, batches(id, name)')
    .single()
  if (error) throw error
  return data
}

export async function updateStudent({ id, ...fields }) {
  const { data, error } = await supabase
    .from('students')
    .update(fields)
    .eq('id', id)
    .select('*, batches(id, name)')
    .single()
  if (error) throw error
  return data
}

export async function bulkInsertStudents(rows) {
  const { data, error } = await supabase
    .from('students')
    .insert(rows)
    .select()
  if (error) throw error
  return data
}
