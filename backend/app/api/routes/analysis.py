from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, BackgroundTasks
from sqlalchemy.orm import Session
import aiofiles
import os
from app.core.database import get_db
from app.core.config import settings
from app.models.schemas import APIResponse
from app.services.video_analysis_service import VideoAnalysisService

router = APIRouter()

@router.post("/upload", response_model=APIResponse)
async def upload_video(
    file: UploadFile = File(...),
    background_tasks: BackgroundTasks = BackgroundTasks(),
    db: Session = Depends(get_db)
):
    """上传视频文件进行分析"""
    
    # 验证文件类型 (测试模式，暂时允许所有类型)
    allowed_types = ["video/mp4", "video/avi", "video/mov", "video/quicktime", "text/plain", "application/octet-stream"]
    if file.content_type not in allowed_types:
        raise HTTPException(status_code=400, detail=f"不支持的文件格式: {file.content_type}")
    
    # 验证文件大小
    if file.size > settings.MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="文件大小超过限制")
    
    # 保存文件
    file_path = os.path.join(settings.UPLOAD_DIR, f"video_{file.filename}")
    async with aiofiles.open(file_path, 'wb') as f:
        content = await file.read()
        await f.write(content)
    
    # 创建分析任务
    video_service = VideoAnalysisService(db)
    analysis = await video_service.create_analysis(file.filename, file_path)
    
    # 后台执行分析
    background_tasks.add_task(video_service.analyze_video, analysis.id)
    
    return APIResponse(data=analysis, message="视频上传成功，正在分析中...")

@router.get("/{analysis_id}", response_model=APIResponse)
async def get_analysis(analysis_id: int, db: Session = Depends(get_db)):
    """获取视频分析结果"""
    video_service = VideoAnalysisService(db)
    analysis = await video_service.get_analysis(analysis_id)
    if not analysis:
        raise HTTPException(status_code=404, detail="分析记录不存在")
    return APIResponse(data=analysis)

@router.get("/", response_model=APIResponse)
async def list_analyses(
    skip: int = 0,
    limit: int = 20,
    db: Session = Depends(get_db)
):
    """获取分析历史列表"""
    video_service = VideoAnalysisService(db)
    analyses = await video_service.list_analyses(skip=skip, limit=limit)
    return APIResponse(data=analyses)