// import { TaskProgressMessage } from '../types'

interface TaskProgressMessage {
  taskId: number
  progress: number
  status: string
  message?: string
}

class WebSocketService {
  private ws: WebSocket | null = null
  private url: string = 'ws://localhost:8080/ws/progress'
  private reconnectAttempts: number = 0
  private maxReconnectAttempts: number = 5
  private reconnectInterval: number = 3000
  private listeners: Map<string, (data: any) => void> = new Map()

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(this.url)

        this.ws.onopen = () => {
          console.log('WebSocket连接已建立')
          this.reconnectAttempts = 0
          resolve()
        }

        this.ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data)
            this.handleMessage(data)
          } catch (error) {
            console.error('解析WebSocket消息失败:', error)
          }
        }

        this.ws.onclose = (event) => {
          console.log('WebSocket连接已关闭')
          this.handleReconnect()
        }

        this.ws.onerror = (error) => {
          console.error('WebSocket错误:', error)
          reject(error)
        }

      } catch (error) {
        reject(error)
      }
    })
  }

  private handleMessage(data: any) {
    // 处理不同类型的消息
    switch (data.type) {
      case 'task_progress':
        this.notifyListeners(`task_${data.task_id}`, data)
        break
      case 'batch_progress':
        this.notifyListeners(`batch_${data.batch_id}`, data)
        break
      case 'ping':
        // 心跳消息，发送pong响应
        this.send({ type: 'pong' })
        break
      default:
        // 广播消息给所有监听器
        this.notifyListeners('*', data)
    }
  }

  private notifyListeners(key: string, data: any) {
    const listener = this.listeners.get(key)
    if (listener) {
      listener(data)
    }
    
    // 同时通知通用监听器
    const generalListener = this.listeners.get('*')
    if (generalListener && key !== '*') {
      generalListener(data)
    }
  }

  private handleReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++
      console.log(`尝试重连WebSocket... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`)
      
      setTimeout(() => {
        this.connect().catch(console.error)
      }, this.reconnectInterval)
    }
  }

  send(data: any): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data))
    }
  }

  // 订阅任务进度更新
  subscribeToTask(taskId: number, callback: (data: TaskProgressMessage) => void): void {
    this.listeners.set(`task_${taskId}`, callback)
  }

  // 订阅批量任务进度更新
  subscribeToBatchTask(batchId: number, callback: (data: any) => void): void {
    this.listeners.set(`batch_${batchId}`, callback)
  }

  // 订阅所有消息
  subscribeToAll(callback: (data: any) => void): void {
    this.listeners.set('*', callback)
  }

  // 取消订阅
  unsubscribe(key: string): void {
    this.listeners.delete(key)
  }

  // 取消任务订阅
  unsubscribeFromTask(taskId: number): void {
    this.listeners.delete(`task_${taskId}`)
  }

  // 取消批量任务订阅
  unsubscribeFromBatchTask(batchId: number): void {
    this.listeners.delete(`batch_${batchId}`)
  }

  // 关闭连接
  disconnect(): void {
    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
    this.listeners.clear()
  }

  // 获取连接状态
  isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN
  }
}

// 导出单例实例
export const websocketService = new WebSocketService()
export default websocketService