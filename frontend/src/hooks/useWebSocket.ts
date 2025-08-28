import { useEffect, useState } from 'react'
import { websocketService } from '../services/websocket'

export const useWebSocket = () => {
  const [isConnected, setIsConnected] = useState(false)
  const [lastMessage, setLastMessage] = useState<any>(null)

  useEffect(() => {
    // 连接WebSocket
    const connect = async () => {
      try {
        await websocketService.connect()
        setIsConnected(true)
        
        // 订阅所有消息
        websocketService.subscribeToAll((data) => {
          setLastMessage(data)
        })
        
      } catch (error) {
        console.error('WebSocket连接失败:', error)
        setIsConnected(false)
      }
    }

    connect()

    // 定期检查连接状态
    const checkConnection = setInterval(() => {
      const connected = websocketService.isConnected()
      setIsConnected(connected)
      
      if (!connected) {
        console.log('WebSocket连接断开，尝试重连...')
        connect()
      }
    }, 5000)

    return () => {
      clearInterval(checkConnection)
      websocketService.disconnect()
      setIsConnected(false)
    }
  }, [])

  return {
    isConnected,
    lastMessage,
    websocketService
  }
}