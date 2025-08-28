from fastapi import APIRouter
from app.api.routes import tasks, analysis, generation, batch_tasks

# Create main router
api_router = APIRouter()

# Register sub-routes
api_router.include_router(tasks.router, prefix="/tasks", tags=["tasks"])
api_router.include_router(analysis.router, prefix="/analysis", tags=["analysis"])  
api_router.include_router(generation.router, prefix="/generation", tags=["generation"])
api_router.include_router(batch_tasks.router, prefix="/batch", tags=["batch-tasks"])