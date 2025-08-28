from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.models.schemas import APIResponse, BatchTaskCreate
from app.services.batch_task_service import BatchTaskService

router = APIRouter()

@router.post("/image-generation", response_model=APIResponse)
async def create_batch_image_generation(
    batch_data: BatchTaskCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    """创建批量文生图任务"""
    
    batch_service = BatchTaskService(db)
    batch_task = await batch_service.create_batch_task(
        name=batch_data.name,
        task_type="image_generation",
        task_inputs=batch_data.task_inputs,
        model_provider=batch_data.model_provider
    )
    
    # 后台执行批量任务
    background_tasks.add_task(batch_service.execute_batch_task, batch_task.id)
    
    return APIResponse(data=batch_task, message="批量文生图任务已创建")

@router.post("/video-generation", response_model=APIResponse)
async def create_batch_video_generation(
    batch_data: BatchTaskCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    """创建批量图生视频任务"""
    
    batch_service = BatchTaskService(db)
    batch_task = await batch_service.create_batch_task(
        name=batch_data.name,
        task_type="video_generation", 
        task_inputs=batch_data.task_inputs,
        model_provider=batch_data.model_provider
    )
    
    # 后台执行批量任务
    background_tasks.add_task(batch_service.execute_batch_task, batch_task.id)
    
    return APIResponse(data=batch_task, message="批量图生视频任务已创建")

@router.get("/{batch_id}", response_model=APIResponse)
async def get_batch_task(batch_id: int, db: Session = Depends(get_db)):
    """获取批量任务详情"""
    batch_service = BatchTaskService(db)
    batch_task = await batch_service.get_batch_task(batch_id)
    if not batch_task:
        raise HTTPException(status_code=404, detail="批量任务不存在")
    return APIResponse(data=batch_task)

@router.post("/{batch_id}/pause", response_model=APIResponse)
async def pause_batch_task(batch_id: int, db: Session = Depends(get_db)):
    """暂停批量任务"""
    batch_service = BatchTaskService(db)
    result = await batch_service.pause_batch_task(batch_id)
    if not result:
        raise HTTPException(status_code=404, detail="批量任务不存在或无法暂停")
    return APIResponse(message="批量任务已暂停")

@router.post("/{batch_id}/resume", response_model=APIResponse) 
async def resume_batch_task(
    batch_id: int,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    """恢复批量任务"""
    batch_service = BatchTaskService(db)
    result = await batch_service.resume_batch_task(batch_id)
    if not result:
        raise HTTPException(status_code=404, detail="批量任务不存在或无法恢复")
    
    # 后台重新执行批量任务
    background_tasks.add_task(batch_service.execute_batch_task, batch_id)
    
    return APIResponse(message="批量任务已恢复")

@router.get("/", response_model=APIResponse)
async def list_batch_tasks(
    skip: int = 0,
    limit: int = 20,
    db: Session = Depends(get_db)
):
    """获取批量任务列表"""
    batch_service = BatchTaskService(db)
    batch_tasks = await batch_service.list_batch_tasks(skip=skip, limit=limit)
    return APIResponse(data=batch_tasks)