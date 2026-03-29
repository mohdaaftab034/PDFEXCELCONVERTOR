import { useQuery } from '@tanstack/react-query'
import { getJobById } from '../api/conversions'

export const useJobStatus = (id) => {
  const { data: job, isLoading } = useQuery({
    queryKey: ['job', id],
    queryFn: () => getJobById(id),
    enabled: !!id,
    refetchInterval: (query) => {
      const state = query?.state?.data?.status
      if (state === 'pending' || state === 'processing') return 2000
      return false
    }
  })

  return { job, isLoading }
}

export default useJobStatus
