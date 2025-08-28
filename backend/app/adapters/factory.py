from typing import Dict, Type
from app.adapters.base import BaseModelAdapter
from app.adapters.openai_adapter import OpenAIAdapter
from app.adapters.claude_adapter import ClaudeAdapter
from app.adapters.gemini_adapter import GeminiAdapter
from app.core.config import settings
import logging

logger = logging.getLogger(__name__)

class ModelAdapterFactory:
    """AI模型适配器工厂"""
    
    _adapters: Dict[str, Type[BaseModelAdapter]] = {
        "openai": OpenAIAdapter,
        "claude": ClaudeAdapter,
        "gemini": GeminiAdapter,
        # 可以继续添加其他适配器
        # "qwen": QwenAdapter,
        # "runway": RunwayMLAdapter,
    }
    
    _instances: Dict[str, BaseModelAdapter] = {}
    
    @classmethod
    def get_adapter(cls, provider: str, model_name: str = "") -> BaseModelAdapter:
        """获取模型适配器实例"""
        if provider not in cls._adapters:
            raise ValueError(f"不支持的模型提供商: {provider}")
        
        # 使用缓存的实例
        cache_key = f"{provider}_{model_name}"
        if cache_key in cls._instances:
            return cls._instances[cache_key]
        
        # 获取API密钥
        api_key = cls._get_api_key(provider)
        if not api_key:
            raise ValueError(f"未配置 {provider} 的API密钥")
        
        # 创建新实例
        adapter_class = cls._adapters[provider]
        if model_name:
            adapter = adapter_class(api_key=api_key, model_name=model_name)
        else:
            adapter = adapter_class(api_key=api_key)
        
        # 缓存实例
        cls._instances[cache_key] = adapter
        
        logger.info(f"创建 {provider} 模型适配器实例")
        return adapter
    
    @classmethod
    def _get_api_key(cls, provider: str) -> str:
        """获取对应提供商的API密钥"""
        key_mapping = {
            "openai": settings.OPENAI_API_KEY,
            "claude": settings.ANTHROPIC_API_KEY,
            "gemini": settings.GEMINI_API_KEY,
            "qwen": settings.QWEN_API_KEY,
        }
        return key_mapping.get(provider, "")
    
    @classmethod
    def list_supported_providers(cls) -> list:
        """列出支持的模型提供商"""
        return list(cls._adapters.keys())
    
    @classmethod
    def validate_provider_config(cls, provider: str) -> bool:
        """验证提供商配置是否完整"""
        try:
            api_key = cls._get_api_key(provider)
            return bool(api_key)
        except:
            return False