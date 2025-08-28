export interface Task {
  id: number
  type: 'video_analysis' | 'text_generation' | 'image_generation' | 'video_generation'
  status: 'pending' | 'running' | 'paused' | 'completed' | 'failed'
  modelProvider: string
  inputData: string
  outputData?: string
  progress: number
  errorMessage?: string
  createdAt: string
  updatedAt: string
}

export interface BatchTask {
  id: number
  name: string
  type: string
  totalCount: number
  completedCount: number
  status: string
  tasks: Task[]
  createdAt: string
  updatedAt: string
}

export interface VideoAnalysisResult {
  videoInfo: {
    duration: number
    resolution: string
    theme: string
    style: string
    audience: string
    tone: string
  }
  scenes: Scene[]
}

export interface Scene {
  id: number
  startTime: number
  endTime: number
  description: string
  setting: string
  characters: string
  actions: string
  text: string
}

export interface TaskProgressMessage {
  taskId: number
  progress: number
  status: string
  message?: string
}