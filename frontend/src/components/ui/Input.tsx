import React from 'react'
import { clsx } from 'clsx'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helper?: string
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  helper,
  className,
  ...props
}) => {
  return (
    <div className="w-full">
      {label && (
        <label className="text-body font-medium mb-2 block">
          {label}
        </label>
      )}
      <input
        className={clsx(
          'input-apple w-full',
          error && 'border-error focus:border-error focus:ring-error',
          className
        )}
        {...props}
      />
      {error && (
        <div className="text-error text-caption mt-1">
          {error}
        </div>
      )}
      {helper && !error && (
        <div className="text-footnote mt-1">
          {helper}
        </div>
      )}
    </div>
  )
}