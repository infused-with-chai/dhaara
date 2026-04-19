import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getAttendanceForDate, upsertAttendance, getAttendanceForMonth } from '@services/attendanceService'
import { toDBDate } from '@utils/dateUtils'

export function useAttendanceForDate({ date, batchId }) {
  return useQuery({
    queryKey: ['attendance', toDBDate(date), batchId],
    queryFn: () => getAttendanceForDate({ date, batchId }),
    enabled: !!date,
  })
}

export function useAttendanceForMonth({ year, month, batchId }) {
  return useQuery({
    queryKey: ['attendance-month', year, month, batchId],
    queryFn: () => getAttendanceForMonth({ year, month, batchId }),
    enabled: !!year && !!month,
  })
}

export function useUpsertAttendance() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: upsertAttendance,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['attendance'] })
    },
  })
}
