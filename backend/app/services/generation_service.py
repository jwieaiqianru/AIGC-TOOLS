from sqlalchemy.orm import Session
from app.models.database import Task
from app.models.schemas import TaskCreate, TaskResponse
from app.services.task_service import TaskService
import logging

logger = logging.getLogger(__name__)

class GenerationService:
    def __init__(self, db: Session):
        self.db = db
        self.task_service = TaskService(db)
    
    async def create_text_generation_task(
        self, 
        task_data: TaskCreate, 
        model_name: str = "gpt-4"
    ) -> TaskResponse:
        """创建文本生成任务"""
        return await self.task_service.create_task(task_data)
    
    async def create_image_generation_task(
        self, 
        task_data: TaskCreate, 
        size: str = "1024x1024", 
        quality: str = "standard"
    ) -> TaskResponse:
        """创建图像生成任务"""
        return await self.task_service.create_task(task_data)
    
    async def execute_text_generation(self, task_id: int):
        """执行文本生成（后台任务）"""
        await self.task_service.execute_task(task_id)
    
    async def execute_image_generation(self, task_id: int):
        """执行图像生成（后台任务）"""
        await self.task_service.execute_task(task_id)