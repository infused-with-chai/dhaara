import { useQuery } from '@tanstack/react-query'
import { supabase } from '@lib/supabase'

export function useProgressData({ year, month, batchId }) {
  return useQuery({
    queryKey: ['progress', year, month, batchId],
    queryFn: async () => {
      const start = `${year}-${String(month).padStart(2, '0')}-01`
      const end = new Date(year, month, 0).toISOString().slice(0, 10)

      let studentQuery = supabase
        .from('students')
        .select('id, name, batch_id, batches(name)')
        .eq('is_active', true)
        .order('name')

      if (batchId) studentQuery = studentQuery.eq('batch_id', batchId)

      const { data: students, error: sErr } = await studentQuery
      if (sErr) throw sErr

      const ids = students.map((s) => s.id)
      if (ids.length === 0) return []

      const { data: records, error: aErr } = await supabase
        .from('attendance')
        .select('*')
        .gte('date', start)
        .lte('date', end)
        .in('student_id', ids)

      if (aErr) throw aErr

      return students.map((s) => {
        const studentRecords = records.filter((r) => r.student_id === s.id)
        const total = studentRecords.length
        const present = studentRecords.filter((r) => r.is_present).length
        const withRatings = studentRecords.filter((r) => r.is_present && r.footwork)

        const avg = (field) =>
          withRatings.length
            ? Math.round(
                (withRatings.reduce((sum, r) => sum + (r[field] || 0), 0) / withRatings.length) * 10
              ) / 10
            : null

        return {
          ...s,
          totalClasses: total,
          presentCount: present,
          attendancePct: total > 0 ? Math.round((present / total) * 100) : 0,
          avgFootwork: avg('footwork'),
          avgExpressions: avg('expressions'),
          avgPostures: avg('postures'),
          records: studentRecords,
        }
      })
    },
    enabled: !!year && !!month,
  })
}
