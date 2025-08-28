import React from 'react'
import { clsx } from 'clsx'
import { VideoIcon, PenToolIcon, ImageIcon, PlayIcon, BarChart3Icon } from 'lucide-react'

interface NavigationProps {
  activeTab: string
  onTabChange: (tab: string) => void
}

const tabs = [
  { id: 'analysis', label: '视频分析', icon: VideoIcon },
  { id: 'generation', label: '内容生成', icon: PenToolIcon },
  { id: 'image', label: '文生图', icon: ImageIcon },
  { id: 'video', label: '图生视频', icon: PlayIcon },
  { id: 'monitor', label: '任务监控', icon: BarChart3Icon }
]

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  onTabChange
}) => {
  return (
    <div className="bg-card border-b border-separator">
      <div className="max-w-6xl mx-auto px-apple">
        <div className="flex items-center justify-between py-4">
          <h1 className="text-title">AI视频制作工具</h1>
          <div className="flex space-x-1">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => onTabChange(id)}
                className={clsx(
                  'flex items-center gap-2 px-4 py-2 rounded-button font-sf font-medium text-[17px] transition-all duration-200',
                  activeTab === id
                    ? 'bg-primary text-white shadow-apple'
                    : 'text-text-secondary hover:text-primary hover:bg-background'
                )}
              >
                <Icon size={18} />
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}