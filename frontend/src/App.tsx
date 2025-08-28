import React, { useState } from 'react'
import { clsx } from 'clsx'
import { Layout, Navigation } from './components/layout'
import { Button, Card } from './components/ui'
import { FileUpload } from './components/features/FileUpload'
import { BatchImageGeneration } from './components/features/BatchImageGeneration'
import { TaskMonitor } from './components/features/TaskMonitor'
import { useWebSocket } from './hooks/useWebSocket'
import { analysisAPI } from './services/api'

function App() {
  const [activeTab, setActiveTab] = useState('analysis')
  const { isConnected } = useWebSocket()
  const [analysisResult, setAnalysisResult] = useState<any>(null)
  const [uploading, setUploading] = useState(false)

  const handleFileUpload = async (file: File) => {
    setUploading(true)
    try {
      const result = await analysisAPI.uploadVideo(file)
      setAnalysisResult(result)
      console.log('视频上传成功:', result)
    } catch (error) {
      console.error('视频上传失败:', error)
    } finally {
      setUploading(false)
    }
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'analysis':
        return (
          <div className="max-w-4xl mx-auto px-apple py-8">
            <Card>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-title">视频分析</h2>
                <div className={clsx(
                  'text-footnote px-3 py-1 rounded-full',
                  isConnected ? 'text-success bg-green-50' : 'text-error bg-red-50'
                )}>
                  WebSocket: {isConnected ? '已连接' : '未连接'}
                </div>
              </div>
              
              <FileUpload
                accept="video/*"
                maxSize={100}
                onFileSelect={handleFileUpload}
                disabled={uploading}
              />
              
              {analysisResult && (
                <div className="mt-6 p-4 bg-green-50 rounded-apple">
                  <h4 className="text-subtitle text-success mb-2">分析任务已创建</h4>
                  <p className="text-caption">
                    任务ID: {analysisResult.id} | 状态: {analysisResult.status}
                  </p>
                </div>
              )}
            </Card>
          </div>
        )
      case 'generation':
        return (
          <div className="max-w-4xl mx-auto px-apple py-8">
            <Card>
              <h2 className="text-title mb-6">内容生成</h2>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 border border-separator rounded-apple">
                    <h3 className="text-subtitle mb-2">📝 剧本生成</h3>
                    <p className="text-caption mb-4">基于视频分析结果生成剧本</p>
                    <Button size="small" disabled>即将开放</Button>
                  </div>
                  <div className="p-4 border border-separator rounded-apple">
                    <h3 className="text-subtitle mb-2">🎬 分镜设计</h3>
                    <p className="text-caption mb-4">将剧本转换为分镜脚本</p>
                    <Button size="small" disabled>即将开放</Button>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        )
      case 'image':
        return (
          <div className="max-w-6xl mx-auto px-apple py-8">
            <BatchImageGeneration />
          </div>
        )
      case 'video':
        return (
          <div className="max-w-6xl mx-auto px-apple py-8">
            <Card>
              <h2 className="text-title mb-6">批量图生视频</h2>
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🎬</div>
                <h3 className="text-subtitle mb-2">批量视频生成</h3>
                <p className="text-caption mb-6">即将支持批量图生视频功能</p>
                <Button disabled>开始生成</Button>
              </div>
            </Card>
          </div>
        )
      case 'monitor':
        return (
          <div className="max-w-6xl mx-auto px-apple py-8">
            <TaskMonitor />
          </div>
        )
      default:
        return null
    }
  }

  return (
    <Layout>
      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
      {renderContent()}
    </Layout>
  )
}

export default App