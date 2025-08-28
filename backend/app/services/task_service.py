from sqlalchemy.orm import Session
from typing import List, Optional
from app.models.database import Task, BatchTask
from app.models.schemas import TaskCreate, TaskUpdate, TaskResponse
import logging

logger = logging.getLogger(__name__)

class TaskService:
    def __init__(self, db: Session):
        self.db = db
    
    async def get_tasks(self, skip: int = 0, limit: int = 100) -> List[TaskResponse]:
        """获取任务列表"""
        tasks = self.db.query(Task).offset(skip).limit(limit).all()
        return [TaskResponse.from_orm(task) for task in tasks]
    
    async def get_task(self, task_id: int) -> Optional[TaskResponse]:
        """获取单个任务"""
        task = self.db.query(Task).filter(Task.id == task_id).first()
        return TaskResponse.from_orm(task) if task else None
    
    async def create_task(self, task_data: TaskCreate) -> TaskResponse:
        """创建新任务"""
        task = Task(
            type=task_data.type,
            model_provider=task_data.model_provider,
            input_data=task_data.input_data,
            status="pending"
        )
        self.db.add(task)
        self.db.commit()
        self.db.refresh(task)
        return TaskResponse.from_orm(task)
    
    async def update_task(self, task_id: int, task_update: TaskUpdate) -> Optional[TaskResponse]:
        """更新任务"""
        task = self.db.query(Task).filter(Task.id == task_id).first()
        if not task:
            return None
            
        if task_update.status:
            task.status = task_update.status
        if task_update.progress is not None:
            task.progress = task_update.progress
        if task_update.output_data:
            task.output_data = task_update.output_data
        if task_update.error_message:
            task.error_message = task_update.error_message
            
        self.db.commit()
        self.db.refresh(task)
        return TaskResponse.from_orm(task)
    
    async def pause_task(self, task_id: int) -> bool:
        """暂停任务"""
        task = self.db.query(Task).filter(Task.id == task_id).first()
        if not task or task.status != "running":
            return False
            
        task.status = "paused"
        self.db.commit()
        return True
    
    async def resume_task(self, task_id: int) -> bool:
        """恢复任务"""
        task = self.db.query(Task).filter(Task.id == task_id).first()
        if not task or task.status != "paused":
            return False
            
        task.status = "pending"
        self.db.commit()
        return True
    
    async def delete_task(self, task_id: int) -> bool:
        """删除任务"""
        task = self.db.query(Task).filter(Task.id == task_id).first()
        if not task:
            return False
            
        self.db.delete(task)
        self.db.commit()
        return True
    
    async def execute_task(self, task_id: int):
        """执行任务（后台任务）"""
        task = self.db.query(Task).filter(Task.id == task_id).first()
        if not task:
            return
            
        try:
            task.status = "running"
            task.progress = 10
            self.db.commit()
            
            # 这里会调用具体的AI适配器执行任务
            # 暂时模拟任务执行
            logger.info(f"开始执行任务 {task_id}: {task.type}")
            
            # 模拟任务完成
            task.status = "completed"
            task.progress = 100
            task.output_data = f"模拟输出结果 for task {task_id}"
            self.db.commit()
            
        except Exception as e:
            task.status = "failed"
            task.error_message = str(e)
            self.db.commit()
            logger.error(f"任务 {task_id} 执行失败: {e}")