import { supabase } from '@lib/supabase'

export async function getFeesForYear({ year, batchId = null }) {
  let studentQuery = supabase
    .from('students')
    .select('id, name, batch_id, fees_amount, batches(name)')
    .eq('is_active', true)
    .order('name')

  if (batchId) studentQuery = studentQuery.eq('batch_id', batchId)

  const { data: students, error: sErr } = await studentQuery
  if (sErr) throw sErr

  const studentIds = students.map((s) => s.id)
  if (studentIds.length === 0) return { students: [], fees: [] }

  const { data: fees, error: fErr } = await supabase
    .from('fees')
    .select('*')
    .eq('year', year)
    .in('student_id', studentIds)

  if (fErr) throw fErr

  return { students, fees }
}

export async function upsertFee(record) {
  const { data, error } = await supabase
    .from('fees')
    .upsert(record, { onConflict: 'student_id,year,month' })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function getFeeSettings() {
  const { data, error } = await supabase
    .from('fee_settings')
    .select('*')
    .limit(1)
    .single()
  if (error) throw error
  return data
}

export async function updateFeeSettings(settings) {
  const { data: existing } = await supabase
    .from('fee_settings')
    .select('id')
    .limit(1)
    .single()

  const { data, error } = await supabase
    .from('fee_settings')
    .update(settings)
    .eq('id', existing.id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function getDashboardStats() {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth() + 1

  // Month date range for attendance
  const monthStart = `${year}-${String(month).padStart(2, '0')}-01`
  const monthEnd = new Date(year, month, 0).toISOString().slice(0, 10)

  // Week date range
  const day = now.getDay() // 0=Sun
  const weekStart = new Date(now)
  weekStart.setDate(now.getDate() - ((day + 6) % 7)) // Monday
  const weekEnd = new Date(weekStart)
  weekEnd.setDate(weekStart.getDate() + 6)
  const weekStartStr = weekStart.toISOString().slice(0, 10)
  const weekEndStr = weekEnd.toISOString().slice(0, 10)

  const [
    { count: activeStudents },
    { data: monthFees },
    { data: monthAtt },
    { data: weekAtt },
  ] = await Promise.all([
    supabase.from('students').select('*', { count: 'exact', head: true }).eq('is_active', true),
    supabase.from('fees').select('status, amount, students(fees_amount)').eq('year', year).eq('month', month),
    supabase.from('attendance').select('is_present').gte('date', monthStart).lte('date', monthEnd),
    supabase.from('attendance').select('is_present').gte('date', weekStartStr).lte('date', weekEndStr),
  ])

  const feesCollected = (monthFees || [])
    .filter((f) => f.status === 'paid')
    .reduce((sum, f) => sum + (f.amount || f.students?.fees_amount || 0), 0)

  const feesDuePending = (monthFees || []).filter((f) => f.status === 'pending')

  const calcPct = (rows) => {
    if (!rows?.length) return null
    const present = rows.filter((r) => r.is_present).length
    return Math.round((present / rows.length) * 100)
  }

  return {
    activeStudents: activeStudents || 0,
    feesCollected,
    feesDueCount: feesDuePending.length,
    feesDueAmount: feesDuePending.reduce(
      (sum, f) => sum + (f.amount || f.students?.fees_amount || 0),
      0
    ),
    attendanceMonth: calcPct(monthAtt),
    attendanceWeek: calcPct(weekAtt),
  }
}

export async function getRedZoneStudents(feeSettings) {
  if (!feeSettings) return []

  const now = new Date()
  let dueDate

  if (feeSettings.due_type === 'fixed_day') {
    dueDate = new Date(now.getFullYear(), now.getMonth(), feeSettings.fixed_day)
  } else {
    dueDate = feeSettings.one_time_date ? new Date(feeSettings.one_time_date) : null
  }

  if (!dueDate) return []

  const twoDaysAgo = new Date(now)
  twoDaysAgo.setDate(now.getDate() - 2)

  if (dueDate > twoDaysAgo) return []

  const month = now.getMonth() + 1
  const year = now.getFullYear()

  const { data, error } = await supabase
    .from('fees')
    .select('*, students(id, name, batches(name))')
    .eq('year', year)
    .eq('month', month)
    .eq('status', 'pending')

  if (error) throw error

  return (data || []).map((f) => ({
    ...f.students,
    feeId: f.id,
    daysOverdue: Math.floor((now - dueDate) / (1000 * 60 * 60 * 24)),
  }))
}
