# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

AI视频制作工具 (AI Video Creation Tool) is a full-stack application for AI-powered video content creation. It analyzes reference videos, generates scripts and storyboards, creates images, and produces video content using multiple AI providers.

## Development Commands

### Backend (FastAPI + Python)
```bash
cd backend

# Setup project with UV (first time)
uv sync

# Activate virtual environment (if needed)
source .venv/bin/activate

# Run development server
uv run python run.py
# Server runs on http://127.0.0.1:8080

# Install new dependencies
uv add package-name

# Install development dependencies
uv add --dev package-name

# Update dependencies
uv sync --upgrade

# Run with UV directly (recommended)
uv run python run.py
```

### Frontend (React + TypeScript + Vite)
```bash
cd frontend

# Install dependencies
npm install

# Development server
npm run dev
# Server runs on http://localhost:5173

# Linting
npm run lint

# Build for production
npm run build
```

## Architecture Overview

### Backend Structure
- **FastAPI Application**: Main app in `app/main.py` with CORS and WebSocket support
- **API Routes**: Modular structure in `app/api/routes/`
  - `/api/tasks/` - Task management
  - `/api/analysis/` - Video analysis
  - `/api/generation/` - Content generation (text, image)
  - `/api/batch/` - Batch processing tasks
- **Services**: Business logic in `app/services/`
- **Models**: Pydantic schemas in `app/models/schemas.py`, SQLAlchemy models in `app/models/database.py`
- **AI Adapters**: Provider abstraction in `app/adapters/` (OpenAI, Claude, etc.)

### Frontend Structure
- **Components**: Organized by purpose
  - `src/components/features/` - Feature-specific components
  - `src/components/ui/` - Reusable UI components  
  - `src/components/layout/` - Layout components
- **Services**: API client in `src/services/api.ts`
- **Hooks**: Custom hooks in `src/hooks/` for tasks, WebSocket, etc.
- **Types**: TypeScript definitions in `src/types/index.ts`

### Key Technical Details

#### Task Management System
Tasks have statuses: `pending`, `running`, `paused`, `completed`, `failed`
Task types: `video_analysis`, `text_generation`, `image_generation`, `video_generation`

#### Real-time Updates
- WebSocket endpoint: `/ws/progress` 
- Frontend connects via `useWebSocket` hook
- Progress updates broadcast to all connected clients

#### API Integration
- Base URL: `http://localhost:8080/api`
- Response format: `{success: boolean, data: any, message: string, code: number}`
- Frontend axios interceptor extracts `data` field automatically

#### Database
- SQLite database: `aigc_video.db`
- Async SQLAlchemy ORM
- Auto-initialization on startup

#### Configuration
- Backend config in `app/core/config.py` using Pydantic Settings
- Environment variables loaded from `.env` file
- API keys for AI providers configured via environment

#### File Uploads
- Upload directory: `uploads/`
- Max file size: 100MB
- Video analysis supports common formats

## AI Provider Integration

The system uses an adapter pattern for AI providers:
- `adapters/openai_adapter.py` - OpenAI GPT and DALL-E
- `adapters/claude_adapter.py` - Anthropic Claude
- `adapters/factory.py` - Provider selection logic

Providers are configured via API keys in environment variables:
- `OPENAI_API_KEY`
- `ANTHROPIC_API_KEY`
- `QWEN_API_KEY`