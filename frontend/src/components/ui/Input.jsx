import { forwardRef, useId } from 'react'
import { twMerge } from 'tailwind-merge'

const Input = forwardRef(({ className, label, error, leftIcon: LeftIcon, rightIcon: RightIcon, id, ...props }, ref) => {
  const generatedId = useId()
  const inputId = id || generatedId

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-text-secondary mb-1.5">
          {label}
        </label>
      )}
      <div className="relative">
        {LeftIcon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <LeftIcon className="h-5 w-5 text-text-muted" />
          </div>
        )}
        <input
          id={inputId}
          ref={ref}
          className={twMerge(
            'block w-full rounded-lg bg-background-elevated border border-border-default text-text-primary placeholder-text-muted focus:border-accent-primary focus:ring-1 focus:ring-accent-primary transition-colors py-2 px-3',
            LeftIcon && 'pl-10',
            RightIcon && 'pr-10',
            error && 'border-accent-danger focus:border-accent-danger focus:ring-accent-danger',
            className
          )}
          {...props}
        />
        {RightIcon && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <RightIcon className="h-5 w-5 text-text-muted" />
          </div>
        )}
      </div>
      {error && (
        <p className="mt-1.5 text-sm text-accent-danger">{error}</p>
      )}
    </div>
  )
})

Input.displayName = 'Input'
export default Input
