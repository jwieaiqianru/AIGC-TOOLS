from sqlalchemy.orm import Session
from typing import List, Dict, Any
from app.models.database import BatchTask, Task
from app.models.schemas import BatchTaskResponse, TaskCreate
from app.services.task_service import TaskService
import logging

logger = logging.getLogger(__name__)

class BatchTaskService:
    def __init__(self, db: Session):
        self.db = db
        self.task_service = TaskService(db)
    
    async def create_batch_task(
        self,
        name: str,
        task_type: str,
        task_inputs: List[Dict[str, Any]],
        model_provider: str
    ) -> BatchTaskResponse:
        """创建批量任务"""
        # 创建批量任务记录
        batch_task = BatchTask(
            name=name,
            type=task_type,
            total_count=len(task_inputs),
            status="pending"
        )
        self.db.add(batch_task)
        self.db.commit()
        self.db.refresh(batch_task)
        
        # 创建子任务
        tasks = []
        for task_input in task_inputs:
            task = Task(
                type=task_type,
                model_provider=model_provider,
                input_data=str(task_input),
                status="pending",
                batch_task_id=batch_task.id
            )
            self.db.add(task)
            tasks.append(task)
        
        self.db.commit()
        
        # 刷新批量任务以获取关联的任务
        self.db.refresh(batch_task)
        return BatchTaskResponse.from_orm(batch_task)
    
    async def get_batch_task(self, batch_id: int) -> BatchTaskResponse:
        """获取批量任务详情"""
        batch_task = self.db.query(BatchTask).filter(BatchTask.id == batch_id).first()
        return BatchTaskResponse.from_orm(batch_task) if batch_task else None
    
    async def list_batch_tasks(self, skip: int = 0, limit: int = 20) -> List[BatchTaskResponse]:
        """获取批量任务列表"""
        batch_tasks = self.db.query(BatchTask).offset(skip).limit(limit).all()
        return [BatchTaskResponse.from_orm(batch_task) for batch_task in batch_tasks]
    
    async def pause_batch_task(self, batch_id: int) -> bool:
        """暂停批量任务"""
        batch_task = self.db.query(BatchTask).filter(BatchTask.id == batch_id).first()
        if not batch_task:
            return False
            
        batch_task.status = "paused"
        # 暂停所有运行中的子任务
        self.db.query(Task).filter(
            Task.batch_task_id == batch_id,
            Task.status == "running"
        ).update({"status": "paused"})
        
        self.db.commit()
        return True
    
    async def resume_batch_task(self, batch_id: int) -> bool:
        """恢复批量任务"""
        batch_task = self.db.query(BatchTask).filter(BatchTask.id == batch_id).first()
        if not batch_task:
            return False
            
        batch_task.status = "running"
        # 恢复所有暂停的子任务
        self.db.query(Task).filter(
            Task.batch_task_id == batch_id,
            Task.status == "paused"
        ).update({"status": "pending"})
        
        self.db.commit()
        return True
    
    async def execute_batch_task(self, batch_id: int):
        """执行批量任务（后台任务）"""
        batch_task = self.db.query(BatchTask).filter(BatchTask.id == batch_id).first()
        if not batch_task:
            return
            
        try:
            batch_task.status = "running"
            self.db.commit()
            
            # 获取所有待执行的子任务
            tasks = self.db.query(Task).filter(
                Task.batch_task_id == batch_id,
                Task.status == "pending"
            ).all()
            
            # 执行所有子任务（这里简化处理，实际应该控制并发数）
            for task in tasks:
                await self.task_service.execute_task(task.id)
                
                # 更新完成计数
                completed_count = self.db.query(Task).filter(
                    Task.batch_task_id == batch_id,
                    Task.status == "completed"
                ).count()
                
                batch_task.completed_count = completed_count
                self.db.commit()
            
            # 检查是否全部完成
            if batch_task.completed_count >= batch_task.total_count:
                batch_task.status = "completed"
            else:
                batch_task.status = "failed"
                
            self.db.commit()
            
        except Exception as e:
            batch_task.status = "failed"
            self.db.commit()
            logger.error(f"批量任务 {batch_id} 执行失败: {e}")