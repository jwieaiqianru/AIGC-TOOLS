import React from 'react'
import { clsx } from 'clsx'

interface CardProps {
  children: React.ReactNode
  className?: string
  padding?: 'none' | 'small' | 'medium' | 'large'
}

export const Card: React.FC<CardProps> = ({
  children,
  className,
  padding = 'medium'
}) => {
  const paddingClasses = {
    none: 'p-0',
    small: 'p-4',
    medium: 'p-6',
    large: 'p-8'
  }
  
  return (
    <div className={clsx(
      'bg-card rounded-apple shadow-apple border border-separator',
      paddingClasses[padding],
      className
    )}>
      {children}
    </div>
  )
}