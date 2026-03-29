import api from './axios'

export const uploadFile = async (formData, onUploadProgress) => {
  // const { data } = await api.post('/conversions/upload', formData, { onUploadProgress })
  // return data
  return new Promise((resolve) => {
    let progress = 0
    const interval = setInterval(() => {
      progress += 20
      if(onUploadProgress) onUploadProgress({ loaded: progress, total: 100 })
      if(progress >= 100) {
        clearInterval(interval)
        const file = formData.get('file')
        resolve({
          id: Math.random().toString(36).substr(2, 9),
          filename: file?.name || 'document.pdf',
          status: 'processing',
          createdAt: new Date().toISOString(),
          size: file?.size || 1024 * 1024,
          type: formData.get('conversionType') || 'bank2excel'
        })
      }
    }, 400)
  })
}

export const getJobs = async (page = 1, limit = 10) => {
  // const { data } = await api.get(`/conversions?page=${page}&limit=${limit}`)
  // return data
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        data: [
          { id: '1', filename: 'Feb_Statement.pdf', type: 'bank2excel', status: 'completed', createdAt: new Date(Date.now() - 3600000).toISOString(), sizeIn: 1024*500, sizeOut: 1024*40 },
          { id: '2', filename: 'Contract.pdf', type: 'pdf2word', status: 'failed', createdAt: new Date(Date.now() - 86400000).toISOString(), sizeIn: 1024*1500, error: 'Document is password protected' },
          { id: '3', filename: 'Q1_Report.pdf', type: 'pdf2pdf', status: 'processing', createdAt: new Date().toISOString(), sizeIn: 1024*3000 }
        ],
        nextPage: null
      })
    }, 500)
  })
}

export const getJobById = async (id) => {
  // const { data } = await api.get(`/conversions/${id}`)
  // return data
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        id,
        status: Math.random() > 0.3 ? 'completed' : 'processing',
        filename: 'Document.pdf',
        createdAt: new Date().toISOString(),
        outputUrl: '#',
        sheetCount: 3,
        sizeOut: 1024*40
      })
    }, 500)
  })
}

export const downloadFile = async (jobId) => {
  // window.open(`${api.defaults.baseURL}/conversions/${jobId}/download`, '_blank')
  console.log('Downloading', jobId)
}

export const deleteJob = async (id) => {
  // await api.delete(`/conversions/${id}`)
  return new Promise((resolve) => setTimeout(resolve, 500))
}
