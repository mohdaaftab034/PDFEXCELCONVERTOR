import { forwardRef } from 'react'
import { twMerge } from 'tailwind-merge'
import { clsx } from 'clsx'
import { motion } from 'framer-motion'
import Spinner from './Spinner'

const variants = {
  primary: 'bg-accent-primary text-white hover:bg-blue-600 border border-transparent',
  secondary: 'bg-accent-secondary text-white hover:bg-purple-600 border border-transparent',
  ghost: 'bg-transparent text-text-secondary hover:bg-background-elevated hover:text-text-primary border border-transparent',
  danger: 'bg-accent-danger text-white hover:bg-red-600 border border-transparent',
}

const sizes = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-base',
  lg: 'px-6 py-3 text-lg font-medium',
}

const Button = forwardRef(({ 
  className, variant = 'primary', size = 'md', isLoading, disabled, icon: Icon, children, ...props 
}, ref) => {
  return (
    <motion.button
      ref={ref}
      whileTap={{ scale: disabled || isLoading ? 1 : 0.98 }}
      className={twMerge(
        clsx(
          'inline-flex items-center justify-center rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-accent-primary/50 disabled:opacity-50 disabled:cursor-not-allowed',
          variants[variant],
          sizes[size],
          className
        )
      )}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <Spinner className="mr-2" size="sm" color="currentColor" />
      ) : Icon ? (
        <Icon className={clsx('mr-2', size === 'sm' ? 'w-4 h-4' : 'w-5 h-5')} />
      ) : null}
      {children}
    </motion.button>
  )
})

Button.displayName = 'Button'
export default Button
