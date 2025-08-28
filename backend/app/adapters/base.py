from abc import ABC, abstractmethod
from typing import Dict, Any, Optional, Callable
import asyncio
import logging

logger = logging.getLogger(__name__)

class BaseModelAdapter(ABC):
    """AI模型适配器基类"""
    
    def __init__(self, api_key: str, model_name: str = ""):
        self.api_key = api_key
        self.model_name = model_name
        self.client = None
    
    @abstractmethod
    async def initialize(self):
        """初始化客户端"""
        pass
    
    @abstractmethod
    async def generate_text(
        self, 
        prompt: str, 
        progress_callback: Optional[Callable] = None,
        **kwargs
    ) -> str:
        """文本生成"""
        pass
    
    @abstractmethod
    async def generate_image(
        self, 
        prompt: str, 
        progress_callback: Optional[Callable] = None,
        **kwargs
    ) -> str:
        """图像生成"""
        pass
    
    @abstractmethod
    async def analyze_video(
        self, 
        video_path: str, 
        progress_callback: Optional[Callable] = None,
        **kwargs
    ) -> Dict[str, Any]:
        """视频分析"""
        pass
    
    async def update_progress(self, progress_callback: Optional[Callable], progress: int, message: str = ""):
        """更新进度"""
        if progress_callback:
            await progress_callback(progress, message)
    
    def validate_config(self) -> bool:
        """验证配置"""
        return bool(self.api_key)