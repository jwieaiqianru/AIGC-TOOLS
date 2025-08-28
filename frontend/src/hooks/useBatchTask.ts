import { useState, useEffect } from 'react'
import { batchAPI } from '../services/api'
import { websocketService } from '../services/websocket'
import type { BatchTask } from '../types'

export const useBatchTask = (batchId?: number) => {
  const [batchTask, setBatchTask] = useState<BatchTask | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // 获取批量任务详情
  const fetchBatchTask = async (id: number) => {
    if (!id) return
    
    setLoading(true)
    setError(null)
    try {
      const batchData = await batchAPI.getBatchTask(id)
      setBatchTask(batchData)
    } catch (err: any) {
      setError(err.message || '获取批量任务失败')
    } finally {
      setLoading(false)
    }
  }

  // 创建批量文生图任务
  const createBatchImageGeneration = async (data: {
    name: string
    model_provider: string
    prompts: string[]
  }) => {
    setLoading(true)
    setError(null)
    try {
      const batchData = await batchAPI.createBatchImageGeneration({
        name: data.name,
        type: 'image_generation',
        model_provider: data.model_provider,
        task_inputs: data.prompts.map(prompt => ({ prompt }))
      })
      
      setBatchTask(batchData)
      
      // 订阅批量任务进度更新
      websocketService.subscribeToBatchTask(batchData.id, (progressData) => {
        setBatchTask(prev => prev ? { ...prev, ...progressData } : null)
      })
      
      return batchData
    } catch (err: any) {
      setError(err.message || '创建批量任务失败')
      throw err
    } finally {
      setLoading(false)
    }
  }

  // 创建批量图生视频任务
  const createBatchVideoGeneration = async (data: {
    name: string
    model_provider: string
    imagePaths: string[]
  }) => {
    setLoading(true)
    setError(null)
    try {
      const batchData = await batchAPI.createBatchVideoGeneration({
        name: data.name,
        type: 'video_generation',
        model_provider: data.model_provider,
        task_inputs: data.imagePaths.map(image_path => ({ image_path }))
      })
      
      setBatchTask(batchData)
      
      // 订阅批量任务进度更新
      websocketService.subscribeToBatchTask(batchData.id, (progressData) => {
        setBatchTask(prev => prev ? { ...prev, ...progressData } : null)
      })
      
      return batchData
    } catch (err: any) {
      setError(err.message || '创建批量任务失败')
      throw err
    } finally {
      setLoading(false)
    }
  }

  // 暂停批量任务
  const pauseBatchTask = async () => {
    if (!batchTask) return
    
    try {
      await batchAPI.pauseBatchTask(batchTask.id)
      setBatchTask(prev => prev ? { ...prev, status: 'paused' } : null)
    } catch (err: any) {
      setError(err.message || '暂停批量任务失败')
    }
  }

  // 继续批量任务
  const resumeBatchTask = async () => {
    if (!batchTask) return
    
    try {
      await batchAPI.resumeBatchTask(batchTask.id)
      setBatchTask(prev => prev ? { ...prev, status: 'running' } : null)
    } catch (err: any) {
      setError(err.message || '继续批量任务失败')
    }
  }

  // 计算整体进度
  const overallProgress = batchTask 
    ? Math.round((batchTask.completed_count / batchTask.total_count) * 100)
    : 0

  useEffect(() => {
    if (batchId) {
      fetchBatchTask(batchId)
    }
    
    return () => {
      if (batchId) {
        websocketService.unsubscribeFromBatchTask(batchId)
      }
    }
  }, [batchId])

  return {
    batchTask,
    loading,
    error,
    overallProgress,
    createBatchImageGeneration,
    createBatchVideoGeneration,
    fetchBatchTask,
    pauseBatchTask,
    resumeBatchTask,
    refetch: () => batchId && fetchBatchTask(batchId)
  }
}