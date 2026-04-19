import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  getFeesForYear,
  upsertFee,
  getFeeSettings,
  updateFeeSettings,
  getDashboardStats,
  getRedZoneStudents,
} from '@services/feeService'

export function useFeesForYear({ year, batchId }) {
  return useQuery({
    queryKey: ['fees', year, batchId],
    queryFn: () => getFeesForYear({ year, batchId }),
    enabled: !!year,
  })
}

export function useUpsertFee() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: upsertFee,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['fees'] }),
  })
}

export function useFeeSettings() {
  return useQuery({
    queryKey: ['fee-settings'],
    queryFn: getFeeSettings,
  })
}

export function useUpdateFeeSettings() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: updateFeeSettings,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['fee-settings'] }),
  })
}

export function useDashboardStats() {
  return useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: getDashboardStats,
  })
}

export function useRedZone(feeSettings) {
  return useQuery({
    queryKey: ['red-zone', feeSettings?.id],
    queryFn: () => getRedZoneStudents(feeSettings),
    enabled: !!feeSettings,
  })
}
