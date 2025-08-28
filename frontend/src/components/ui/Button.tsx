import React from 'react'
import { clsx } from 'clsx'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger'
  size?: 'small' | 'medium' | 'large'
  loading?: boolean
  children: React.ReactNode
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'medium',
  loading = false,
  className,
  disabled,
  children,
  ...props
}) => {
  const baseClasses = 'font-sf font-medium transition-all duration-200 ease-out focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2'
  
  const variantClasses = {
    primary: 'bg-primary text-white hover:bg-[#0051D0] hover:shadow-apple-hover hover:-translate-y-0.5',
    secondary: 'bg-background text-primary border border-separator hover:bg-white hover:border-primary',
    danger: 'bg-error text-white hover:bg-red-600 hover:shadow-red-400/40 hover:-translate-y-0.5'
  }
  
  const sizeClasses = {
    small: 'px-3 py-2 text-[15px] rounded-button',
    medium: 'px-5 py-3 text-[17px] rounded-button',
    large: 'px-6 py-4 text-[17px] rounded-button'
  }
  
  return (
    <button
      className={clsx(
        baseClasses,
        variantClasses[variant],
        sizeClasses[size],
        (disabled || loading) && 'opacity-50 cursor-not-allowed transform-none hover:transform-none',
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
          {children}
        </div>
      ) : (
        children
      )}
    </button>
  )
}