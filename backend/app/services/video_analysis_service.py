from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
from app.models.database import VideoAnalysis
from app.models.schemas import VideoAnalysisResponse, VideoAnalysisCreate
from app.adapters.factory import ModelAdapterFactory
import logging
import json

logger = logging.getLogger(__name__)

class VideoAnalysisService:
    def __init__(self, db: Session):
        self.db = db
    
    async def create_analysis(self, filename: str, file_path: str) -> VideoAnalysisResponse:
        """创建视频分析记录"""
        analysis = VideoAnalysis(
            filename=filename,
            file_path=file_path
        )
        self.db.add(analysis)
        self.db.commit()
        self.db.refresh(analysis)
        return VideoAnalysisResponse.from_orm(analysis)
    
    async def get_analysis(self, analysis_id: int) -> Optional[VideoAnalysisResponse]:
        """获取分析结果"""
        analysis = self.db.query(VideoAnalysis).filter(VideoAnalysis.id == analysis_id).first()
        return VideoAnalysisResponse.from_orm(analysis) if analysis else None
    
    async def list_analyses(self, skip: int = 0, limit: int = 20) -> List[VideoAnalysisResponse]:
        """获取分析历史列表"""
        analyses = self.db.query(VideoAnalysis).offset(skip).limit(limit).all()
        return [VideoAnalysisResponse.from_orm(analysis) for analysis in analyses]
    
    async def analyze_video(self, analysis_id: int, provider: str = "gemini", model_name: str = "gemini-2.5-flash"):
        """执行视频分析（后台任务）"""
        analysis = self.db.query(VideoAnalysis).filter(VideoAnalysis.id == analysis_id).first()
        if not analysis:
            return
            
        try:
            logger.info(f"开始分析视频: {analysis.filename}，使用提供商: {provider}")
            
            # 获取AI适配器
            adapter = ModelAdapterFactory.get_adapter(provider, model_name)
            await adapter.initialize()
            
            # 创建进度回调函数
            async def progress_callback(progress: int, message: str = ""):
                logger.info(f"视频分析进度 {analysis_id}: {progress}% - {message}")
                # 这里可以通过WebSocket发送进度更新
            
            # 调用AI适配器分析视频
            analysis_result = await adapter.analyze_video(
                analysis.file_path, 
                progress_callback=progress_callback
            )
            
            logger.info(analysis_result)
            # 打印分析结果到日志
            logger.info(f"视频分析结果 {analysis_id}:")
            logger.info(f"视频信息: {json.dumps(analysis_result.get('videoInfo', {}), ensure_ascii=False, indent=2)}")
            logger.info(f"场景数量: {len(analysis_result.get('scenes', []))}")
            
            # 打印每个场景的详细信息
            for i, scene in enumerate(analysis_result.get('scenes', []), 1):
                logger.info(f"场景 {i}: {scene.get('startTime', 0)}-{scene.get('endTime', 0)}秒 - {scene.get('description', 'N/A')[:100]}...")
            
            # 将结果保存到数据库
            analysis.analysis_result = json.dumps(analysis_result, ensure_ascii=False)
            self.db.commit()
            
            logger.info(f"视频分析完成: {analysis.filename}")
            logger.info(f"分析结果已保存到数据库，记录ID: {analysis_id}")
            
        except Exception as e:
            logger.error(f"视频分析失败 {analysis_id}: {e}")
            # 可以在这里更新分析状态为失败
            analysis.analysis_result = json.dumps({
                "error": str(e),
                "status": "failed"
            }, ensure_ascii=False)
            self.db.commit()