from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.models.schemas import (
    TaskResponse, TaskCreate, TaskUpdate, APIResponse
)
from app.services.task_service import TaskService

router = APIRouter()

@router.get("/", response_model=APIResponse)
async def get_tasks(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """获取任务列表"""
    task_service = TaskService(db)
    tasks = await task_service.get_tasks(skip=skip, limit=limit)
    return APIResponse(data=tasks)

@router.get("/{task_id}", response_model=APIResponse)
async def get_task(task_id: int, db: Session = Depends(get_db)):
    """获取单个任务"""
    task_service = TaskService(db)
    task = await task_service.get_task(task_id)
    if not task:
        raise HTTPException(status_code=404, detail="任务不存在")
    return APIResponse(data=task)

@router.post("/", response_model=APIResponse)
async def create_task(
    task: TaskCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    """创建新任务"""
    task_service = TaskService(db)
    new_task = await task_service.create_task(task)
    
    # 后台执行任务
    background_tasks.add_task(task_service.execute_task, new_task.id)
    
    return APIResponse(data=new_task, message="任务创建成功")

@router.put("/{task_id}", response_model=APIResponse)
async def update_task(
    task_id: int,
    task_update: TaskUpdate,
    db: Session = Depends(get_db)
):
    """更新任务"""
    task_service = TaskService(db)
    updated_task = await task_service.update_task(task_id, task_update)
    if not updated_task:
        raise HTTPException(status_code=404, detail="任务不存在")
    return APIResponse(data=updated_task, message="任务更新成功")

@router.post("/{task_id}/pause", response_model=APIResponse)
async def pause_task(task_id: int, db: Session = Depends(get_db)):
    """暂停任务"""
    task_service = TaskService(db)
    result = await task_service.pause_task(task_id)
    if not result:
        raise HTTPException(status_code=404, detail="任务不存在或无法暂停")
    return APIResponse(message="任务已暂停")

@router.post("/{task_id}/resume", response_model=APIResponse)
async def resume_task(
    task_id: int,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    """恢复任务"""
    task_service = TaskService(db)
    result = await task_service.resume_task(task_id)
    if not result:
        raise HTTPException(status_code=404, detail="任务不存在或无法恢复")
    
    # 后台重新执行任务
    background_tasks.add_task(task_service.execute_task, task_id)
    
    return APIResponse(message="任务已恢复")

@router.delete("/{task_id}", response_model=APIResponse)
async def delete_task(task_id: int, db: Session = Depends(get_db)):
    """删除任务"""
    task_service = TaskService(db)
    result = await task_service.delete_task(task_id)
    if not result:
        raise HTTPException(status_code=404, detail="任务不存在")
    return APIResponse(message="任务删除成功")