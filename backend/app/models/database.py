from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base

class Task(Base):
    __tablename__ = "tasks"
    
    id = Column(Integer, primary_key=True, index=True)
    type = Column(String(50), nullable=False)  # video_analysis, text_generation, etc.
    status = Column(String(20), default="pending")  # pending, running, paused, completed, failed
    model_provider = Column(String(50))  # openai, anthropic, qwen, etc.
    input_data = Column(Text)
    output_data = Column(Text)
    progress = Column(Integer, default=0)  # 0-100
    error_message = Column(Text)
    batch_task_id = Column(Integer, ForeignKey("batch_tasks.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # 关系
    batch_task = relationship("BatchTask", back_populates="tasks")

class BatchTask(Base):
    __tablename__ = "batch_tasks"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    type = Column(String(50), nullable=False)
    total_count = Column(Integer, default=0)
    completed_count = Column(Integer, default=0)
    status = Column(String(20), default="pending")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # 关系
    tasks = relationship("Task", back_populates="batch_task")

class VideoAnalysis(Base):
    __tablename__ = "video_analyses"
    
    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=False)
    analysis_result = Column(Text)  # JSON格式的分析结果
    created_at = Column(DateTime(timezone=True), server_default=func.now())