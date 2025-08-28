from typing import Dict, Any, Optional, Callable
import logging
import time
from google import genai
from google.genai import types
from .base import BaseModelAdapter

logger = logging.getLogger(__name__)

class GeminiAdapter(BaseModelAdapter):
    """Google Gemini AI适配器"""
    
    def __init__(self, api_key: str, model_name: str = "gemini-2.5-flash"):
        super().__init__(api_key, model_name)
        self.client = None
    
    async def initialize(self):
        """初始化Gemini客户端"""
        try:
            self.client = genai.Client(api_key=self.api_key)
            logger.info("Gemini客户端初始化成功")
        except Exception as e:
            logger.error(f"Gemini客户端初始化失败: {e}")
            raise
    
    async def generate_text(
        self, 
        prompt: str, 
        progress_callback: Optional[Callable] = None,
        **kwargs
    ) -> str:
        """文本生成"""
        if not self.client:
            await self.initialize()
        
        try:
            await self.update_progress(progress_callback, 10, "开始文本生成...")
            
            response = self.client.models.generate_content(
                model=self.model_name,
                contents=prompt
            )
            
            await self.update_progress(progress_callback, 100, "文本生成完成")
            return response.text
            
        except Exception as e:
            logger.error(f"文本生成失败: {e}")
            raise
    
    async def generate_image(
        self, 
        prompt: str, 
        progress_callback: Optional[Callable] = None,
        **kwargs
    ) -> str:
        """图像生成 - Gemini目前主要支持文本和视频理解，图像生成可能需要其他模型"""
        raise NotImplementedError("Gemini适配器暂不支持图像生成，请使用其他适配器")
    
    async def analyze_video(
        self, 
        video_path: str, 
        progress_callback: Optional[Callable] = None,
        **kwargs
    ) -> Dict[str, Any]:
        """视频分析"""
        if not self.client:
            await self.initialize()
        
        try:
            await self.update_progress(progress_callback, 10, "开始上传视频...")
            
            # 上传视频文件到Gemini
            uploaded_file = self.client.files.upload(
                file=video_path,
                config=types.UploadFileConfig(mime_type='video/mp4')
            )
            
            await self.update_progress(progress_callback, 30, "视频上传完成，等待处理...")
            
            # 等待视频处理完成
            while uploaded_file.state == 'PROCESSING':
                time.sleep(2)
                uploaded_file = self.client.files.get(name=uploaded_file.name)
                await self.update_progress(progress_callback, 50, "视频处理中...")
            
            if uploaded_file.state == 'FAILED':
                raise Exception("视频处理失败")
            
            await self.update_progress(progress_callback, 70, "开始视频分析...")
            
            # 构建详细的分析提示词
            analysis_prompt = """
            请详细分析这个视频并返回JSON格式的结果，包含以下信息：
            1. videoInfo: 视频基本信息
               - duration: 视频时长（秒）
               - resolution: 分辨率
               - theme: 视频主题
               - style: 视频风格
               - audience: 目标受众
               - tone: 语调风格
            
            2. scenes: 场景分析数组，每个场景包含：
               - id: 场景编号
               - startTime: 开始时间（秒）
               - endTime: 结束时间（秒）
               - description: 场景描述
               - setting: 场景设置/背景
               - characters: 出现的人物或角色
               - actions: 主要动作或行为
               - text: 画面中的文字内容或对话
               - objects: 重要物品或道具
               - mood: 场景情绪或氛围
            
            请确保返回的是有效的JSON格式。
            """
            
            # 调用Gemini进行视频分析
            response = self.client.models.generate_content(
                model=self.model_name,
                contents=[
                    types.Content(
                        parts=[
                            types.Part.from_uri(
                                file_uri=uploaded_file.uri,
                                mime_type=uploaded_file.mime_type
                            ),
                            types.Part.from_text(text=analysis_prompt)
                        ]
                    )
                ]
            )
            
            await self.update_progress(progress_callback, 90, "解析分析结果...")
            
            # 解析响应结果
            result_text = response.text.strip()
            
            # 尝试提取JSON内容
            try:
                import json
                import re
                
                # 寻找JSON块
                json_match = re.search(r'```json\s*(.*?)\s*```', result_text, re.DOTALL)
                if json_match:
                    json_str = json_match.group(1)
                else:
                    # 如果没有代码块，尝试直接解析
                    json_str = result_text
                
                analysis_result = json.loads(json_str)
                
            except json.JSONDecodeError:
                # 如果JSON解析失败，返回原始文本分析结果的结构化版本
                logger.warning("无法解析为JSON，返回结构化的文本分析结果")
                analysis_result = {
                    "videoInfo": {
                        "duration": 0,
                        "resolution": "未知",
                        "theme": "分析中提取",
                        "style": "根据内容判断",
                        "audience": "通用",
                        "tone": "分析确定"
                    },
                    "scenes": [
                        {
                            "id": 1,
                            "startTime": 0,
                            "endTime": 30,
                            "description": result_text[:200] + "..." if len(result_text) > 200 else result_text,
                            "setting": "根据视频内容分析",
                            "characters": "视频中的人物",
                            "actions": "主要动作描述",
                            "text": "画面文字或对话",
                            "objects": "重要物品",
                            "mood": "场景氛围"
                        }
                    ],
                    "raw_analysis": result_text
                }
            
            # 清理临时文件
            try:
                self.client.files.delete(name=uploaded_file.name)
            except Exception as e:
                logger.warning(f"清理临时文件失败: {e}")
            
            await self.update_progress(progress_callback, 100, "视频分析完成")
            return analysis_result
            
        except Exception as e:
            logger.error(f"视频分析失败: {e}")
            # 清理临时文件（如果存在）
            try:
                if 'uploaded_file' in locals() and uploaded_file:
                    self.client.files.delete(name=uploaded_file.name)
            except:
                pass
            raise
    
    def validate_config(self) -> bool:
        """验证配置"""
        return bool(self.api_key)