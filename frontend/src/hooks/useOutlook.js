import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getOutlookStatus, connectOutlook, disconnectOutlook, sendViaOutlook, saveToOneDrive } from '../api/integrations'
import { toast } from 'sonner'

export const useOutlook = () => {
  const queryClient = useQueryClient()

  const { data: statusData, isLoading: isStatusLoading } = useQuery({
    queryKey: ['outlook-status'],
    queryFn: getOutlookStatus
  })

  const { mutate: connect, isPending: isConnecting } = useMutation({
    mutationFn: connectOutlook,
    onSuccess: () => {
      queryClient.invalidateQueries(['outlook-status'])
      toast.success('Connected to Outlook successfully')
    }
  })

  const { mutate: disconnect, isPending: isDisconnecting } = useMutation({
    mutationFn: disconnectOutlook,
    onSuccess: () => {
      queryClient.invalidateQueries(['outlook-status'])
      toast.success('Disconnected from Outlook')
    }
  })

  const { mutate: sendMail, isPending: isSending } = useMutation({
    mutationFn: ({ jobId, data }) => sendViaOutlook(jobId, data),
    onSuccess: () => toast.success('Email sent successfully'),
    onError: () => toast.error('Failed to send email')
  })

  const { mutate: saveToDrive, isPending: isSaving } = useMutation({
    mutationFn: ({ jobId, path }) => saveToOneDrive(jobId, path),
    onSuccess: () => toast.success('Saved to OneDrive'),
    onError: () => toast.error('Failed to save to OneDrive')
  })

  return {
    status: statusData,
    isConnected: !!statusData?.isConnected,
    isStatusLoading,
    connect,
    isConnecting,
    disconnect,
    isDisconnecting,
    sendMail,
    isSending,
    saveToDrive,
    isSaving
  }
}

export default useOutlook
