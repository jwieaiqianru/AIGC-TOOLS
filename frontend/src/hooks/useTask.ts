import { useState, useEffect } from 'react'
import { taskAPI } from '../services/api'
import { websocketService } from '../services/websocket'
import type { Task } from '../types'

export const useTask = (taskId?: number) => {
  const [task, setTask] = useState<Task | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // 获取任务详情
  const fetchTask = async (id: number) => {
    if (!id) return
    
    setLoading(true)
    setError(null)
    try {
      const taskData = await taskAPI.getTask(id)
      setTask(taskData)
    } catch (err: any) {
      setError(err.message || '获取任务失败')
    } finally {
      setLoading(false)
    }
  }

  // 创建任务
  const createTask = async (taskData: {
    type: string
    model_provider: string
    input_data: string
  }) => {
    setLoading(true)
    setError(null)
    try {
      const newTask = await taskAPI.createTask(taskData)
      setTask(newTask)
      
      // 订阅任务进度更新
      websocketService.subscribeToTask(newTask.id, (progressData) => {
        setTask(prev => prev ? { ...prev, ...progressData } : null)
      })
      
      return newTask
    } catch (err: any) {
      setError(err.message || '创建任务失败')
      throw err
    } finally {
      setLoading(false)
    }
  }

  // 暂停任务
  const pauseTask = async () => {
    if (!task) return
    
    try {
      await taskAPI.pauseTask(task.id)
      setTask(prev => prev ? { ...prev, status: 'paused' } : null)
    } catch (err: any) {
      setError(err.message || '暂停任务失败')
    }
  }

  // 继续任务
  const resumeTask = async () => {
    if (!task) return
    
    try {
      await taskAPI.resumeTask(task.id)
      setTask(prev => prev ? { ...prev, status: 'running' } : null)
    } catch (err: any) {
      setError(err.message || '继续任务失败')
    }
  }

  // 删除任务
  const deleteTask = async () => {
    if (!task) return
    
    try {
      await taskAPI.deleteTask(task.id)
      websocketService.unsubscribeFromTask(task.id)
      setTask(null)
    } catch (err: any) {
      setError(err.message || '删除任务失败')
    }
  }

  useEffect(() => {
    if (taskId) {
      fetchTask(taskId)
    }
    
    return () => {
      if (taskId) {
        websocketService.unsubscribeFromTask(taskId)
      }
    }
  }, [taskId])

  return {
    task,
    loading,
    error,
    createTask,
    fetchTask,
    pauseTask,
    resumeTask,
    deleteTask,
    refetch: () => taskId && fetchTask(taskId)
  }
}