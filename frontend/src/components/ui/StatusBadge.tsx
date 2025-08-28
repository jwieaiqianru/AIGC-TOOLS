import React from 'react'
import { clsx } from 'clsx'
import { CheckCircle, AlertCircle, Clock, X } from 'lucide-react'

interface StatusBadgeProps {
  status: 'completed' | 'running' | 'paused' | 'failed' | 'pending'
  size?: 'small' | 'medium'
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  size = 'medium'
}) => {
  const config = {
    completed: {
      icon: CheckCircle,
      text: '已完成',
      className: 'text-success bg-green-50 border-green-200'
    },
    running: {
      icon: Clock,
      text: '运行中',
      className: 'text-primary bg-blue-50 border-blue-200'
    },
    paused: {
      icon: Clock,
      text: '已暂停',
      className: 'text-warning bg-orange-50 border-orange-200'
    },
    failed: {
      icon: X,
      text: '失败',
      className: 'text-error bg-red-50 border-red-200'
    },
    pending: {
      icon: AlertCircle,
      text: '等待中',
      className: 'text-text-tertiary bg-gray-50 border-gray-200'
    }
  }
  
  const { icon: Icon, text, className } = config[status]
  
  const sizeClasses = {
    small: 'px-2 py-1 text-[11px]',
    medium: 'px-3 py-1.5 text-[13px]'
  }
  
  const iconSizes = {
    small: 12,
    medium: 14
  }
  
  return (
    <div className={clsx(
      'inline-flex items-center gap-1 rounded-full border font-sf font-medium',
      className,
      sizeClasses[size]
    )}>
      <Icon size={iconSizes[size]} />
      {text}
    </div>
  )
}