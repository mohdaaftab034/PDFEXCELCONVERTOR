import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { UserPlus } from 'lucide-react'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import useAuth from '../../hooks/useAuth'

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"]
})

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } }
}

const RegisterPage = () => {
  const { register: registerUser, isRegisterLoading, registerError } = useAuth()
  
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema)
  })

  const onSubmit = (data) => {
    registerUser(data)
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
        <h2 className="text-2xl font-display font-bold text-text-primary mb-2">Create an Account</h2>
        <p className="text-text-secondary">Sign up to get started with DocFlow</p>
      </motion.div>

      {registerError && (
        <motion.div variants={itemVariants} className="bg-accent-danger/10 border border-accent-danger/20 text-accent-danger px-4 py-3 rounded-xl mb-6 text-sm flex items-center gap-2">
          <span className="shrink-0">⚠️</span>
          {registerError.message || 'Registration failed. Please try again.'}
        </motion.div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <motion.div variants={itemVariants}>
          <Input
            label="Full Name"
            placeholder="John Doe"
            {...register('name')}
            error={errors.name?.message}
          />
        </motion.div>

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
          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            {...register('password')}
            error={errors.password?.message}
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <Input
            label="Confirm Password"
            type="password"
            placeholder="••••••••"
            {...register('confirmPassword')}
            error={errors.confirmPassword?.message}
          />
        </motion.div>

        <motion.div variants={itemVariants} className="pt-4">
          <Button 
            type="submit" 
            className="w-full py-2.5 text-base shadow-lg shadow-accent-primary/20" 
            isLoading={isRegisterLoading}
            icon={!isRegisterLoading ? UserPlus : null}
          >
            Create Account
          </Button>
        </motion.div>

        <motion.div variants={itemVariants} className="text-center mt-6">
          <p className="text-sm text-text-secondary">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-accent-primary hover:text-blue-400 transition-colors">
              Sign in instead
            </Link>
          </p>
        </motion.div>
      </form>
    </motion.div>
  )
}

export default RegisterPage
