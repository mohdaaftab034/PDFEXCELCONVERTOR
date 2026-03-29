import { useMutation } from '@tanstack/react-query'
import { login as loginApi, register as registerApi, logout as logoutApi } from '../api/auth'
import useAuthStore from '../store/authStore'
import { toast } from 'sonner'
import { useNavigate } from 'react-router-dom'

export const useAuth = () => {
  const { setAuth, clearAuth } = useAuthStore()
  const navigate = useNavigate()

  const { mutate: login, isPending: isLoginLoading, error: loginError } = useMutation({
    mutationFn: ({ email, password }) => loginApi(email, password),
    onSuccess: (data) => {
      setAuth(data.user, data.token)
      toast.success('Login successful!')
      navigate('/dashboard')
    },
    onError: (err) => {
      toast.error(err.message || 'Login failed')
    }
  })

  const { mutate: register, isPending: isRegisterLoading, error: registerError } = useMutation({
    mutationFn: ({ name, email, password }) => registerApi(name, email, password),
    onSuccess: (data) => {
      setAuth(data.user, data.token)
      toast.success('Registration successful!')
      navigate('/dashboard')
    },
    onError: (err) => {
      toast.error(err.message || 'Registration failed')
    }
  })

  const { mutate: logout } = useMutation({
    mutationFn: logoutApi,
    onSuccess: () => {
      clearAuth()
      navigate('/login')
    }
  })

  return {
    login,
    isLoginLoading,
    loginError,
    register,
    isRegisterLoading,
    registerError,
    logout
  }
}

export default useAuth
