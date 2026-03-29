import api from './axios'

let mockConnected = false

export const getOutlookStatus = async () => {
  // const { data } = await api.get('/integrations/outlook/status')
  // return data
  return new Promise((resolve) => setTimeout(() => resolve({ isConnected: mockConnected, email: mockConnected ? 'user@example.com' : null }), 500))
}

export const connectOutlook = async () => {
  // const { data } = await api.post('/integrations/outlook/connect')
  // window.location.href = data.authUrl
  return new Promise((resolve) => {
    setTimeout(() => {
      mockConnected = true
      resolve({ success: true })
    }, 1000)
  })
}

export const disconnectOutlook = async () => {
  // await api.post('/integrations/outlook/disconnect')
  return new Promise((resolve) => {
    setTimeout(() => {
      mockConnected = false
      resolve({ success: true })
    }, 500)
  })
}

export const sendViaOutlook = async (jobId, { to, subject, body }) => {
  // await api.post(`/integrations/outlook/send/${jobId}`, { to, subject, body })
  return new Promise((resolve) => setTimeout(resolve, 1500))
}

export const saveToOneDrive = async (jobId, folderPath) => {
  // await api.post(`/integrations/onedrive/save/${jobId}`, { folderPath })
  return new Promise((resolve) => setTimeout(resolve, 1000))
}
