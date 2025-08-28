import React from 'react'
import { clsx } from 'clsx'

interface ProgressBarProps {
  value: number // 0-100
  className?: string
  size?: 'small' | 'medium' | 'large'
  showPercentage?: boolean
  color?: 'primary' | 'success' | 'warning' | 'error'
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  className,
  size = 'medium',
  showPercentage = false,
  color = 'primary'
}) => {
  const sizeClasses = {
    small: 'h-1',
    medium: 'h-1.5',
    large: 'h-2'
  }
  
  const colorClasses = {
    primary: 'bg-primary',
    success: 'bg-success',
    warning: 'bg-warning',
    error: 'bg-error'
  }
  
  const clampedValue = Math.min(100, Math.max(0, value))
  
  return (
    <div className={clsx('w-full', className)}>
      <div className={clsx(
        'bg-separator rounded-full overflow-hidden',
        sizeClasses[size]
      )}>
        <div
          className={clsx(
            'h-full transition-all duration-300 ease-out rounded-full',
            colorClasses[color]
          )}
          style={{ width: `${clampedValue}%` }}
        />
      </div>
      {showPercentage && (
        <div className="text-caption mt-1 text-right">
          {Math.round(clampedValue)}%
        </div>
      )}
    </div>
  )
}