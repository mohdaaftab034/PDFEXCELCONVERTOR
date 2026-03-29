import { useState } from 'react'
import { useMutation, useInfiniteQuery } from '@tanstack/react-query'
import { uploadFile as uploadFileApi, getJobs } from '../api/conversions'
import { toast } from 'sonner'

export const useConversion = () => {
  const [uploadProgress, setUploadProgress] = useState(0)

  const { mutateAsync: uploadFile, isPending: isUploading } = useMutation({
    mutationFn: (formData) => uploadFileApi(formData, (progressEvent) => {
      const p = Math.round((progressEvent.loaded * 100) / progressEvent.total)
      setUploadProgress(p)
    }),
    onSuccess: () => {
      setUploadProgress(0)
    },
    onError: () => {
      toast.error('Upload failed')
      setUploadProgress(0)
    }
  })

  const {
    data: jobsData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading: isLoadingJobs
  } = useInfiniteQuery({
    queryKey: ['jobs'],
    queryFn: ({ pageParam = 1 }) => getJobs(pageParam),
    getNextPageParam: (lastPage) => lastPage.nextPage,
  })

  const jobs = jobsData?.pages.flatMap(page => page.data) || []

  return {
    uploadFile,
    isUploading,
    uploadProgress,
    jobs,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoadingJobs
  }
}

export default useConversion
