import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LogIn } from 'lucide-react'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import useAuth from '../../hooks/useAuth'

const schema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(1, 'Password is required')
})

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } }
}

const LoginPage = () => {
  const { login, isLoginLoading, loginError } = useAuth()
  
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema)
  })

  const onSubmit = (data) => {
    login(data)
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
      }}
      className="w-full"
    >
      <motion.div variants={itemVariants} className="text-center mb-8">
        <h2 className="text-2xl font-display font-bold text-text-primary mb-2">Welcome Back</h2>
        <p className="text-text-secondary">Log in to continue to DocFlow</p>
      </motion.div>

      {loginError && (
        <motion.div variants={itemVariants} className="bg-accent-danger/10 border border-accent-danger/20 text-accent-danger px-4 py-3 rounded-xl mb-6 text-sm flex items-center gap-2">
          <span className="shrink-0">⚠️</span>
          {loginError.message || 'Login failed. Please verify your credentials.'}
        </motion.div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <motion.div variants={itemVariants}>
          <Input
            label="Email Address"
            type="email"
            placeholder="you@example.com"
            {...register('email')}
            error={errors.email?.message}
          />
        </motion.div>
        
        <motion.div variants={itemVariants}>
          <div className="flex justify-between items-center mb-1.5">
            <label className="block text-sm font-medium text-text-secondary">Password</label>
            <a href="#" className="text-xs font-medium text-accent-primary hover:text-blue-400 transition-colors">
              Forgot password?
            </a>
          </div>
          <Input
            type="password"
            placeholder="••••••••"
            {...register('password')}
            error={errors.password?.message}
          />
        </motion.div>

        <motion.div variants={itemVariants} className="flex items-center">
          <input
            id="remember-me"
            type="checkbox"
            className="h-4 w-4 rounded border-border-default bg-background-elevated text-accent-primary focus:ring-accent-primary focus:ring-offset-background-primary"
          />
          <label htmlFor="remember-me" className="ml-2 block text-sm text-text-secondary cursor-pointer">
            Remember me
          </label>
        </motion.div>

        <motion.div variants={itemVariants} className="pt-2">
          <Button 
            type="submit" 
            className="w-full py-2.5 text-base shadow-lg shadow-accent-primary/20" 
            isLoading={isLoginLoading}
            icon={!isLoginLoading ? LogIn : null}
          >
            Sign In
          </Button>
        </motion.div>

        <motion.div variants={itemVariants} className="text-center mt-6">
          <p className="text-sm text-text-secondary">
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold text-accent-primary hover:text-blue-400 transition-colors">
              Create an account
            </Link>
          </p>
        </motion.div>
      </form>
    </motion.div>
  )
}

export default LoginPage
