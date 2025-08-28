import React, { useState, useEffect } from 'react'
import { Card, StatusBadge, ProgressBar, Button } from '../ui'
import { useWebSocket } from '../../hooks/useWebSocket'
import { taskAPI, batchAPI } from '../../services/api'
import type { Task, BatchTask } from '../../types'
import { RefreshCw, Pause, Play, Trash2 } from 'lucide-react'

export const TaskMonitor: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([])
  const [batchTasks, setBatchTasks] = useState<BatchTask[]>([])
  const [loading, setLoading] = useState(false)
  const { isConnected, lastMessage } = useWebSocket()

  // 获取任务列表
  const fetchTasks = async () => {
    setLoading(true)
    try {
      const [taskList, batchList] = await Promise.all([
        taskAPI.getTasks(0, 50),
        batchAPI.getBatchTasksList(0, 20)
      ])
      setTasks(taskList || [])
      setBatchTasks(batchList || [])
    } catch (error) {
      console.error('获取任务列表失败:', error)
    } finally {
      setLoading(false)
    }
  }

  // 处理任务操作
  const handleTaskAction = async (taskId: number, action: 'pause' | 'resume' | 'delete') => {
    try {
      switch (action) {
        case 'pause':
          await taskAPI.pauseTask(taskId)
          break
        case 'resume':
          await taskAPI.resumeTask(taskId)
          break
        case 'delete':
          await taskAPI.deleteTask(taskId)
          break
      }
      fetchTasks() // 刷新列表
    } catch (error) {
      console.error(`任务${action}操作失败:`, error)
    }
  }

  // 处理批量任务操作
  const handleBatchTaskAction = async (batchId: number, action: 'pause' | 'resume') => {
    try {
      switch (action) {
        case 'pause':
          await batchAPI.pauseBatchTask(batchId)
          break
        case 'resume':
          await batchAPI.resumeBatchTask(batchId)
          break
      }
      fetchTasks() // 刷新列表
    } catch (error) {
      console.error(`批量任务${action}操作失败:`, error)
    }
  }

  // 监听WebSocket消息更新
  useEffect(() => {
    if (lastMessage) {
      if (lastMessage.type === 'task_progress') {
        setTasks(prev => 
          prev.map(task => 
            task.id === lastMessage.task_id 
              ? { ...task, ...lastMessage }
              : task
          )
        )
      } else if (lastMessage.type === 'batch_progress') {
        setBatchTasks(prev =>
          prev.map(batch =>
            batch.id === lastMessage.batch_id
              ? { ...batch, ...lastMessage }
              : batch
          )
        )
      }
    }
  }, [lastMessage])

  // 初始加载
  useEffect(() => {
    fetchTasks()
  }, [])

  // 统计信息
  const stats = {
    running: tasks.filter(t => t.status === 'running').length + 
             batchTasks.filter(b => b.status === 'running').length,
    paused: tasks.filter(t => t.status === 'paused').length + 
            batchTasks.filter(b => b.status === 'paused').length,
    completed: tasks.filter(t => t.status === 'completed').length + 
               batchTasks.filter(b => b.status === 'completed').length,
    failed: tasks.filter(t => t.status === 'failed').length + 
            batchTasks.filter(b => b.status === 'failed').length
  }

  return (
    <div className="space-y-6">
      {/* 连接状态和统计 */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-title">任务监控中心</h2>
          <div className="flex items-center gap-4">
            <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-footnote ${
              isConnected ? 'bg-green-50 text-success' : 'bg-red-50 text-error'
            }`}>
              <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-success' : 'bg-error'}`} />
              {isConnected ? '实时连接' : '连接断开'}
            </div>
            <Button size="small" onClick={fetchTasks} loading={loading}>
              <RefreshCw size={16} />
              刷新
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-apple">
            <div className="text-2xl font-bold text-primary">{stats.running}</div>
            <div className="text-caption">运行中</div>
          </div>
          <div className="text-center p-4 bg-orange-50 rounded-apple">
            <div className="text-2xl font-bold text-warning">{stats.paused}</div>
            <div className="text-caption">已暂停</div>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-apple">
            <div className="text-2xl font-bold text-success">{stats.completed}</div>
            <div className="text-caption">已完成</div>
          </div>
          <div className="text-center p-4 bg-red-50 rounded-apple">
            <div className="text-2xl font-bold text-error">{stats.failed}</div>
            <div className="text-caption">失败</div>
          </div>
        </div>
      </Card>

      {/* 批量任务列表 */}
      {batchTasks.length > 0 && (
        <Card>
          <h3 className="text-subtitle mb-4">批量任务</h3>
          <div className="space-y-4">
            {batchTasks.map(batch => (
              <div key={batch.id} className="border border-separator rounded-apple p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <h4 className="text-body font-medium">{batch.name}</h4>
                    <StatusBadge status={batch.status as any} />
                  </div>
                  <div className="flex gap-2">
                    {batch.status === 'running' ? (
                      <Button
                        size="small"
                        variant="secondary"
                        onClick={() => handleBatchTaskAction(batch.id, 'pause')}
                      >
                        <Pause size={14} />
                      </Button>
                    ) : batch.status === 'paused' && (
                      <Button
                        size="small"
                        onClick={() => handleBatchTaskAction(batch.id, 'resume')}
                      >
                        <Play size={14} />
                      </Button>
                    )}
                  </div>
                </div>

                <div className="flex justify-between items-center mb-2">
                  <span className="text-caption">
                    进度: {batch.completed_count}/{batch.total_count}
                  </span>
                  <span className="text-caption">
                    {Math.round((batch.completed_count / batch.total_count) * 100)}%
                  </span>
                </div>
                <ProgressBar 
                  value={(batch.completed_count / batch.total_count) * 100} 
                  size="small"
                />
                
                <div className="text-footnote text-text-tertiary mt-2">
                  创建时间: {new Date(batch.created_at).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* 单个任务列表 */}
      {tasks.length > 0 && (
        <Card>
          <h3 className="text-subtitle mb-4">单个任务</h3>
          <div className="space-y-3">
            {tasks.map(task => (
              <div key={task.id} className="flex items-center justify-between p-3 border border-separator rounded-apple">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-body">
                      任务 #{task.id} - {task.type.replace('_', ' ')}
                    </span>
                    <StatusBadge status={task.status} size="small" />
                  </div>
                  
                  <div className="flex items-center gap-4 mb-2">
                    <span className="text-footnote">模型: {task.model_provider}</span>
                    <span className="text-footnote">
                      进度: {task.progress}%
                    </span>
                  </div>
                  
                  <ProgressBar value={task.progress} size="small" />
                  
                  {task.error_message && (
                    <div className="text-error text-footnote mt-1">
                      错误: {task.error_message}
                    </div>
                  )}
                </div>

                <div className="flex gap-2 ml-4">
                  {task.status === 'running' && (
                    <Button
                      size="small"
                      variant="secondary"
                      onClick={() => handleTaskAction(task.id, 'pause')}
                    >
                      <Pause size={14} />
                    </Button>
                  )}
                  
                  {task.status === 'paused' && (
                    <Button
                      size="small"
                      onClick={() => handleTaskAction(task.id, 'resume')}
                    >
                      <Play size={14} />
                    </Button>
                  )}
                  
                  <Button
                    size="small"
                    variant="danger"
                    onClick={() => handleTaskAction(task.id, 'delete')}
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* 无任务状态 */}
      {tasks.length === 0 && batchTasks.length === 0 && !loading && (
        <Card>
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📋</div>
            <h3 className="text-subtitle mb-2">暂无活跃任务</h3>
            <p className="text-caption">开始创建任务来查看实时进度</p>
          </div>
        </Card>
      )}
    </div>
  )
}