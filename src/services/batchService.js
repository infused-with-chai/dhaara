import { supabase } from '@lib/supabase'

export async function getAllBatches() {
  const { data, error } = await supabase
    .from('batches')
    .select('*')
    .eq('is_active', true)
    .order('name')
  if (error) throw error
  return data
}
