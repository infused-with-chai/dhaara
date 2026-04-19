import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getStudents, addStudent, updateStudent, bulkInsertStudents } from '@services/studentService'

export function useStudents(filters = {}) {
  return useQuery({
    queryKey: ['students', filters],
    queryFn: () => getStudents(filters),
  })
}

export function useAddStudent() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: addStudent,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['students'] }),
  })
}

export function useUpdateStudent() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: updateStudent,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['students'] }),
  })
}

export function useBulkInsertStudents() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: bulkInsertStudents,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['students'] }),
  })
}
