from fastapi import WebSocket
from typing import List, Dict
import json
import logging

logger = logging.getLogger(__name__)

class WebSocketManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []
        self.task_subscribers: Dict[int, List[WebSocket]] = {}
    
    async def connect(self, websocket: WebSocket):
        """连接WebSocket客户端"""
        await websocket.accept()
        self.active_connections.append(websocket)
        logger.info(f"WebSocket客户端连接成功，当前连接数: {len(self.active_connections)}")
    
    def disconnect(self, websocket: WebSocket):
        """断开WebSocket客户端"""
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
            logger.info(f"WebSocket客户端断开连接，当前连接数: {len(self.active_connections)}")
        
        # 清理任务订阅
        for task_id, subscribers in self.task_subscribers.items():
            if websocket in subscribers:
                subscribers.remove(websocket)
    
    async def send_personal_message(self, message: dict, websocket: WebSocket):
        """发送个人消息"""
        try:
            await websocket.send_json(message)
        except Exception as e:
            logger.error(f"发送个人消息失败: {e}")
            self.disconnect(websocket)
    
    async def broadcast(self, message: dict):
        """广播消息到所有连接的客户端"""
        disconnected_clients = []
        
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except Exception as e:
                logger.error(f"广播消息失败: {e}")
                disconnected_clients.append(connection)
        
        # 清理断开的连接
        for client in disconnected_clients:
            self.disconnect(client)
    
    def subscribe_to_task(self, task_id: int, websocket: WebSocket):
        """订阅任务进度更新"""
        if task_id not in self.task_subscribers:
            self.task_subscribers[task_id] = []
        
        if websocket not in self.task_subscribers[task_id]:
            self.task_subscribers[task_id].append(websocket)
            logger.info(f"客户端订阅任务 {task_id} 的进度更新")
    
    async def send_task_progress(self, task_id: int, progress_data: dict):
        """发送任务进度更新"""
        if task_id in self.task_subscribers:
            disconnected_clients = []
            
            message = {
                "type": "task_progress",
                "task_id": task_id,
                **progress_data
            }
            
            for websocket in self.task_subscribers[task_id]:
                try:
                    await websocket.send_json(message)
                except Exception as e:
                    logger.error(f"发送任务进度失败: {e}")
                    disconnected_clients.append(websocket)
            
            # 清理断开的连接
            for client in disconnected_clients:
                if client in self.task_subscribers[task_id]:
                    self.task_subscribers[task_id].remove(client)
                self.disconnect(client)
    
    async def send_batch_progress(self, batch_id: int, progress_data: dict):
        """发送批量任务进度更新"""
        message = {
            "type": "batch_progress", 
            "batch_id": batch_id,
            **progress_data
        }
        await self.broadcast(message)