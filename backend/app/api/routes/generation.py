from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.schemas import APIResponse, TaskCreate
from app.services.generation_service import GenerationService

router = APIRouter()

@router.post("/text", response_model=APIResponse)
async def generate_text(
    prompt: str,
    model_provider: str = "openai",
    model_name: str = "gpt-4",
    background_tasks: BackgroundTasks = BackgroundTasks(),
    db: Session = Depends(get_db)
):
    """生成文本内容（剧本、分镜等）"""
    
    generation_service = GenerationService(db)
    
    # 创建任务
    task_data = TaskCreate(
        type="text_generation",
        model_provider=model_provider,
        input_data=prompt
    )
    
    task = await generation_service.create_text_generation_task(task_data, model_name)
    
    # 后台执行生成
    background_tasks.add_task(generation_service.execute_text_generation, task.id)
    
    return APIResponse(data=task, message="文本生成任务已创建")

@router.post("/image", response_model=APIResponse)
async def generate_image(
    prompt: str,
    model_provider: str = "openai",
    size: str = "1024x1024",
    quality: str = "standard",
    background_tasks: BackgroundTasks = BackgroundTasks(),
    db: Session = Depends(get_db)
):
    """生成单张图片"""
    
    generation_service = GenerationService(db)
    
    # 创建任务
    task_data = TaskCreate(
        type="image_generation",
        model_provider=model_provider,
        input_data=prompt
    )
    
    task = await generation_service.create_image_generation_task(
        task_data, size=size, quality=quality
    )
    
    # 后台执行生成
    background_tasks.add_task(generation_service.execute_image_generation, task.id)
    
    return APIResponse(data=task, message="图片生成任务已创建")