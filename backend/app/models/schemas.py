from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
from datetime import datetime
from enum import Enum

class TaskStatus(str, Enum):
    PENDING = "pending"
    RUNNING = "running"
    PAUSED = "paused"
    COMPLETED = "completed"
    FAILED = "failed"

class TaskType(str, Enum):
    VIDEO_ANALYSIS = "video_analysis"
    TEXT_GENERATION = "text_generation"
    IMAGE_GENERATION = "image_generation"
    VIDEO_GENERATION = "video_generation"

class TaskBase(BaseModel):
    model_config = ConfigDict(protected_namespaces=())
    
    type: TaskType
    model_provider: str
    input_data: str

class TaskCreate(TaskBase):
    pass

class TaskUpdate(BaseModel):
    status: Optional[TaskStatus] = None
    progress: Optional[int] = Field(None, ge=0, le=100)
    output_data: Optional[str] = None
    error_message: Optional[str] = None

class TaskResponse(TaskBase):
    id: int
    status: TaskStatus
    progress: int = 0
    output_data: Optional[str] = None
    error_message: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True

class BatchTaskBase(BaseModel):
    name: str
    type: str

class BatchTaskCreate(BatchTaskBase):
    task_inputs: List[Dict[str, Any]]
    model_provider: str

class BatchTaskResponse(BatchTaskBase):
    id: int
    total_count: int
    completed_count: int
    status: str
    tasks: List[TaskResponse] = []
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True

class VideoAnalysisBase(BaseModel):
    filename: str
    file_path: str

class VideoAnalysisCreate(VideoAnalysisBase):
    pass

class VideoAnalysisResponse(VideoAnalysisBase):
    id: int
    analysis_result: Optional[str] = None  # 改为字符串类型，前端负责解析
    created_at: datetime
    
    class Config:
        from_attributes = True

class TaskProgressMessage(BaseModel):
    task_id: int
    progress: int
    status: TaskStatus
    message: Optional[str] = None

class APIResponse(BaseModel):
    success: bool = True
    data: Optional[Any] = None
    message: str = "操作成功"
    code: int = 200