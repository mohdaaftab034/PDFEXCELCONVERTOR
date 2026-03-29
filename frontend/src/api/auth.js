import api from './axios'

export const login = async (email, password) => {
  // Simulate API call for now
  // const { data } = await api.post('/auth/login', { email, password })
  // return data
  
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (email && password) {
        resolve({ user: { id: 1, name: 'Test User', email }, token: 'fake-jwt-token' })
      } else {
        reject(new Error('Invalid credentials'))
      }
    }, 1000)
  })
}

export const register = async (name, email, password) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ user: { id: 1, name, email }, token: 'fake-jwt-token' })
    }, 1000)
  })
}

export const logout = async () => {
  // await api.post('/auth/logout')
  return Promise.resolve()
}

export const getMe = async () => {
  const { data } = await api.get('/auth/me')
  return data
}
