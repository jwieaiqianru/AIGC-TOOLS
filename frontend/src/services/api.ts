import axios from 'axios'
import type { 
  Task, 
  BatchTask, 
  VideoAnalysisResult, 
  TaskProgressMessage 
} from '../types'

const API_BASE_URL = 'http://localhost:8080/api'

// 创建axios实例
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// 响应拦截器
api.interceptors.response.use(
  (response) => {
    // 如果后端返回的是包装格式 {success, data, message}，则提取data
    if (response.data && typeof response.data === 'object' && 'success' in response.data) {
      return { ...response, data: response.data.data }
    }
    return response
  },
  (error) => {
    console.error('API Error:', error)
    return Promise.reject(error)
  }
)

// 任务相关API
export const taskAPI = {
  // 获取任务列表
  getTasks: async (skip = 0, limit = 100): Promise<Task[]> => {
    const response = await api.get(`/tasks/?skip=${skip}&limit=${limit}`)
    return response.data
  },

  // 获取单个任务
  getTask: async (taskId: number): Promise<Task> => {
    const response = await api.get(`/tasks/${taskId}`)
    return response.data
  },

  // 创建任务
  createTask: async (taskData: {
    type: string
    model_provider: string
    input_data: string
  }): Promise<Task> => {
    const response = await api.post('/tasks/', taskData)
    return response.data
  },

  // 暂停任务
  pauseTask: async (taskId: number): Promise<void> => {
    await api.post(`/tasks/${taskId}/pause`)
  },

  // 继续任务
  resumeTask: async (taskId: number): Promise<void> => {
    await api.post(`/tasks/${taskId}/resume`)
  },

  // 删除任务
  deleteTask: async (taskId: number): Promise<void> => {
    await api.delete(`/tasks/${taskId}`)
  }
}

// 视频分析API
export const analysisAPI = {
  // 上传视频进行分析
  uploadVideo: async (file: File): Promise<any> => {
    const formData = new FormData()
    formData.append('file', file)
    
    const response = await api.post('/analysis/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    return response.data
  },

  // 获取分析结果
  getAnalysis: async (analysisId: number): Promise<any> => {
    const response = await api.get(`/analysis/${analysisId}`)
    return response.data
  },

  // 获取分析历史
  getAnalysesList: async (skip = 0, limit = 20): Promise<any[]> => {
    const response = await api.get(`/analysis/?skip=${skip}&limit=${limit}`)
    return response.data
  }
}

// 内容生成API
export const generationAPI = {
  // 生成文本
  generateText: async (
    prompt: string, 
    modelProvider = 'openai', 
    modelName = 'gpt-4'
  ): Promise<Task> => {
    const response = await api.post('/generation/text', {
      prompt,
      model_provider: modelProvider,
      model_name: modelName
    })
    return response.data
  },

  // 生成图片
  generateImage: async (
    prompt: string, 
    modelProvider = 'openai',
    size = '1024x1024',
    quality = 'standard'
  ): Promise<Task> => {
    const response = await api.post('/generation/image', {
      prompt,
      model_provider: modelProvider,
      size,
      quality
    })
    return response.data
  }
}

// 批量任务API
export const batchAPI = {
  // 创建批量文生图任务
  createBatchImageGeneration: async (data: {
    name: string
    type: string
    model_provider: string
    task_inputs: Array<{prompt: string}>
  }): Promise<BatchTask> => {
    const response = await api.post('/batch/image-generation', data)
    return response.data
  },

  // 创建批量图生视频任务
  createBatchVideoGeneration: async (data: {
    name: string
    type: string
    model_provider: string
    task_inputs: Array<{image_path: string}>
  }): Promise<BatchTask> => {
    const response = await api.post('/batch/video-generation', data)
    return response.data
  },

  // 获取批量任务详情
  getBatchTask: async (batchId: number): Promise<BatchTask> => {
    const response = await api.get(`/batch/${batchId}`)
    return response.data
  },

  // 暂停批量任务
  pauseBatchTask: async (batchId: number): Promise<void> => {
    await api.post(`/batch/${batchId}/pause`)
  },

  // 继续批量任务
  resumeBatchTask: async (batchId: number): Promise<void> => {
    await api.post(`/batch/${batchId}/resume`)
  },

  // 获取批量任务列表
  getBatchTasksList: async (skip = 0, limit = 20): Promise<BatchTask[]> => {
    const response = await api.get(`/batch/?skip=${skip}&limit=${limit}`)
    return response.data
  }
}

export default api