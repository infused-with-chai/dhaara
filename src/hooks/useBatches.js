import { useQuery } from '@tanstack/react-query'
import { getAllBatches } from '@services/batchService'

export function useBatches() {
  return useQuery({
    queryKey: ['batches'],
    queryFn: getAllBatches,
    staleTime: 5 * 60 * 1000,
  })
}

export function useBatchOptions() {
  const { data: batches = [] } = useBatches()
  return [
    { value: '', label: 'All Batches' },
    ...batches.map((b) => ({ value: b.id, label: b.name })),
  ]
}
