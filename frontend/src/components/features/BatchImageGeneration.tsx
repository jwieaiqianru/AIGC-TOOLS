import React, { useState } from 'react'
import { Button, Card, Input, ProgressBar, StatusBadge } from '../ui'
import { useBatchTask } from '../../hooks/useBatchTask'
import { Trash2, Plus, Play, Pause, Download } from 'lucide-react'

interface BatchImageGenerationProps {
  className?: string
}

export const BatchImageGeneration: React.FC<BatchImageGenerationProps> = ({ className }) => {
  const [prompts, setPrompts] = useState<string[]>([''])
  const [taskName, setTaskName] = useState('批量文生图任务')
  const [modelProvider, setModelProvider] = useState('openai')
  const { 
    batchTask, 
    loading, 
    error, 
    overallProgress,
    createBatchImageGeneration,
    pauseBatchTask,
    resumeBatchTask 
  } = useBatchTask()

  const addPrompt = () => {
    setPrompts([...prompts, ''])
  }

  const updatePrompt = (index: number, value: string) => {
    const newPrompts = [...prompts]
    newPrompts[index] = value
    setPrompts(newPrompts)
  }

  const removePrompt = (index: number) => {
    if (prompts.length > 1) {
      setPrompts(prompts.filter((_, i) => i !== index))
    }
  }

  const handleStartGeneration = async () => {
    const validPrompts = prompts.filter(p => p.trim())
    if (validPrompts.length === 0) {
      alert('请添加至少一个提示词')
      return
    }

    try {
      await createBatchImageGeneration({
        name: taskName,
        model_provider: modelProvider,
        prompts: validPrompts
      })
    } catch (error) {
      console.error('创建批量任务失败:', error)
    }
  }

  const handlePause = () => {
    if (batchTask?.status === 'running') {
      pauseBatchTask()
    } else {
      resumeBatchTask()
    }
  }

  return (
    <div className={className}>
      {!batchTask ? (
        // 任务创建界面
        <Card>
          <h2 className="text-title mb-6">批量文生图</h2>
          
          {/* 基本设置 */}
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="任务名称"
                value={taskName}
                onChange={(e) => setTaskName(e.target.value)}
                placeholder="输入任务名称"
              />
              
              <div>
                <label className="text-body font-medium mb-2 block">AI模型</label>
                <select 
                  className="input-apple w-full"
                  value={modelProvider}
                  onChange={(e) => setModelProvider(e.target.value)}
                >
                  <option value="openai">OpenAI DALL-E 3</option>
                  <option value="midjourney" disabled>Midjourney (即将支持)</option>
                  <option value="stable-diffusion" disabled>Stable Diffusion (即将支持)</option>
                </select>
              </div>
            </div>

            {/* 提示词管理 */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-subtitle">提示词列表 ({prompts.length})</h3>
                <Button size="small" onClick={addPrompt}>
                  <Plus size={16} />
                  添加提示词
                </Button>
              </div>
              
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {prompts.map((prompt, index) => (
                  <div key={index} className="flex gap-3 items-start">
                    <div className="flex-1">
                      <Input
                        placeholder={`提示词 ${index + 1}: 描述要生成的图像...`}
                        value={prompt}
                        onChange={(e) => updatePrompt(index, e.target.value)}
                      />
                    </div>
                    {prompts.length > 1 && (
                      <Button
                        variant="secondary"
                        size="small"
                        onClick={() => removePrompt(index)}
                      >
                        <Trash2 size={16} />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* 生成参数 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-background rounded-apple">
              <div>
                <span className="text-caption">图片尺寸</span>
                <p className="text-body">1024×1024</p>
              </div>
              <div>
                <span className="text-caption">质量</span>
                <p className="text-body">高清</p>
              </div>
              <div>
                <span className="text-caption">预估费用</span>
                <p className="text-body">${(prompts.filter(p => p.trim()).length * 0.08).toFixed(2)}</p>
              </div>
            </div>

            <div className="flex gap-4">
              <Button 
                onClick={handleStartGeneration}
                loading={loading}
                disabled={prompts.filter(p => p.trim()).length === 0}
              >
                <Play size={16} />
                开始生成
              </Button>
              <Button variant="secondary" disabled>
                <Download size={16} />
                导入提示词
              </Button>
            </div>
          </div>
        </Card>
      ) : (
        // 任务执行界面
        <Card>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-title">{batchTask.name}</h2>
            <StatusBadge status={batchTask.status as any} />
          </div>

          {/* 总体进度 */}
          <div className="mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-body">总体进度</span>
              <span className="text-caption">
                {batchTask.completed_count}/{batchTask.total_count} 已完成
              </span>
            </div>
            <ProgressBar value={overallProgress} showPercentage />
          </div>

          {/* 任务控制 */}
          <div className="flex gap-4 mb-6">
            <Button
              onClick={handlePause}
              variant={batchTask.status === 'running' ? 'secondary' : 'primary'}
              disabled={batchTask.status === 'completed' || batchTask.status === 'failed'}
            >
              {batchTask.status === 'running' ? (
                <>
                  <Pause size={16} />
                  暂停任务
                </>
              ) : (
                <>
                  <Play size={16} />
                  继续任务
                </>
              )}
            </Button>
            
            <Button variant="secondary" disabled>
              <Download size={16} />
              下载结果
            </Button>
          </div>

          {/* 子任务列表 */}
          <div>
            <h3 className="text-subtitle mb-4">子任务详情</h3>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {batchTask.tasks?.map((task, index) => (
                <div key={task.id} className="flex items-center justify-between p-4 border border-separator rounded-apple">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-caption">任务 {index + 1}</span>
                      <StatusBadge status={task.status as any} size="small" />
                    </div>
                    <p className="text-footnote text-text-tertiary mb-2">
                      {JSON.parse(task.input_data).prompt || task.input_data}
                    </p>
                    <ProgressBar value={task.progress} size="small" />
                  </div>
                  
                  {task.status === 'completed' && (
                    <div className="ml-4">
                      <div className="w-16 h-16 bg-green-100 rounded-apple flex items-center justify-center">
                        <span className="text-success text-xs">✓ 完成</span>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {error && (
            <div className="mt-4 p-4 bg-red-50 text-error rounded-apple">
              {error}
            </div>
          )}
        </Card>
      )}
    </div>
  )
}