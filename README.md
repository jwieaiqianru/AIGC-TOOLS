# AI视频制作工具

基于AI的全栈视频内容创作平台，支持视频分析、智能脚本生成、批量图像/视频制作和实时任务监控。

## 🚀 功能特性

### 🎬 视频分析
- 支持多格式视频文件上传（最大100MB）
- AI驱动的视频内容分析和结构解析
- 自动提取关键帧和内容要素

### 📝 智能内容生成
- AI剧本生成（支持OpenAI GPT、Anthropic Claude）
- 自动分镜设计和故事板创建
- 多模型支持和可配置参数

### 🖼️ 批量图像生成
- 基于分镜描述的批量文生图
- 支持DALL-E、Stable Diffusion等主流模型
- 实时生成进度跟踪

### 🎥 批量视频生成
- 图片转视频批量处理
- RunwayML等视频生成模型集成
- 智能视频片段合成

### 📊 实时任务监控
- WebSocket实时任务状态推送
- 可视化进度条和状态管理
- 支持任务暂停、继续、取消操作

## 🛠️ 技术架构

### 前端技术栈
- **框架**: React 19 + TypeScript
- **构建工具**: Vite 7
- **UI框架**: Tailwind CSS 4.0 (Apple风格设计)
- **状态管理**: React Hooks
- **HTTP客户端**: Axios
- **实时通信**: WebSocket + Stomp.js
- **UI组件**: Headless UI + Lucide React

### 后端技术栈
- **框架**: FastAPI (Python)
- **数据库**: SQLite + SQLAlchemy ORM
- **AI集成**: OpenAI API、Anthropic API、通义千问
- **文件处理**: 异步文件上传和处理
- **实时通信**: WebSocket支持
- **任务队列**: 异步任务处理

## 📁 项目结构

```
aigc-tools/
├── frontend/                    # React前端应用
│   ├── src/
│   │   ├── components/         # UI组件
│   │   │   ├── features/      # 功能组件
│   │   │   │   ├── BatchImageGeneration.tsx
│   │   │   │   ├── FileUpload.tsx
│   │   │   │   └── TaskMonitor.tsx
│   │   │   ├── layout/        # 布局组件
│   │   │   │   ├── Layout.tsx
│   │   │   │   └── Navigation.tsx
│   │   │   └── ui/            # 基础UI组件
│   │   │       ├── Button.tsx
│   │   │       ├── Card.tsx
│   │   │       ├── Input.tsx
│   │   │       ├── ProgressBar.tsx
│   │   │       └── StatusBadge.tsx
│   │   ├── hooks/             # 自定义Hooks
│   │   │   ├── useBatchTask.ts
│   │   │   ├── useTask.ts
│   │   │   └── useWebSocket.ts
│   │   ├── services/          # API服务
│   │   │   ├── api.ts
│   │   │   └── websocket.ts
│   │   ├── types/             # TypeScript类型
│   │   │   └── index.ts
│   │   ├── App.tsx            # 主应用组件
│   │   ├── main.tsx           # 应用入口
│   │   └── index.css          # 全局样式
│   ├── public/                # 静态资源
│   ├── package.json
│   ├── vite.config.ts
│   └── postcss.config.js
├── app/                        # FastAPI后端应用
│   ├── api/                   # API路由
│   │   └── routes/
│   │       ├── tasks.py
│   │       ├── analysis.py
│   │       ├── generation.py
│   │       └── batch_tasks.py
│   ├── adapters/              # AI模型适配器
│   │   ├── openai_adapter.py
│   │   ├── claude_adapter.py
│   │   └── factory.py
│   ├── services/              # 业务服务
│   │   ├── task_service.py
│   │   ├── generation_service.py
│   │   ├── video_analysis_service.py
│   │   └── websocket_manager.py
│   ├── models/                # 数据模型
│   │   ├── database.py
│   │   └── schemas.py
│   ├── core/                  # 核心配置
│   │   ├── config.py
│   │   └── database.py
│   └── main.py                # FastAPI应用入口
├── uploads/                    # 文件上传目录
├── venv/                      # Python虚拟环境
├── requirements.txt           # Python依赖
├── run.py                     # 后端启动脚本
├── aigc_video.db             # SQLite数据库
├── CLAUDE.md                 # Claude Code配置
└── README.md                 # 项目说明
```

## 🚀 快速开始

### 环境要求

- Node.js >= 18
- Python >= 3.9
- Git

### 1. 克隆项目

```bash
git clone <repository-url>
cd aigc-tools
```

### 2. 后端服务启动

```bash
# 创建虚拟环境
python3 -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 安装依赖
pip install -r requirements.txt

# 启动后端服务
python run.py
```

后端服务将在 `http://127.0.0.1:8080` 启动

### 3. 前端应用启动

```bash
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

前端应用将在 `http://localhost:5173` 启动

### 4. 配置AI API密钥

在项目根目录创建 `.env` 文件：

```bash
# OpenAI配置
OPENAI_API_KEY=your_openai_api_key

# Anthropic配置  
ANTHROPIC_API_KEY=your_anthropic_api_key

# 通义千问配置
QWEN_API_KEY=your_qwen_api_key
```

## 🔗 API接口

### 主要端点

- **任务管理**: `GET/POST/DELETE /api/tasks/`
- **视频分析**: `POST /api/analysis/upload`
- **文本生成**: `POST /api/generation/text`
- **图像生成**: `POST /api/generation/image`
- **批量任务**: `POST /api/batch/image-generation`
- **WebSocket**: `ws://localhost:8080/ws/progress`

### 响应格式

```json
{
  "success": true,
  "data": {...},
  "message": "操作成功",
  "code": 200
}
```

## 🎨 设计系统

### Apple风格设计语言
- **配色**: iOS蓝色主题 (#007AFF) + 系统灰度
- **字体**: SF Pro Text / SF Pro Display
- **圆角**: 8px (按钮) / 12px (卡片)
- **阴影**: 细腻的投影和动画效果

### 响应式设计
- 支持桌面端和移动端
- 自适应布局和组件
- 优雅的加载和过渡动画

## 📊 实时功能

### WebSocket连接
- 自动连接管理和断线重连
- 任务进度实时推送
- 连接状态可视化指示器

### 任务状态流
```
pending → running → completed/failed
```

## 🔧 开发指南

### 前端开发
```bash
cd frontend
npm run dev      # 启动开发服务器
npm run build    # 构建生产版本
npm run lint     # 代码检查
npm run preview  # 预览构建结果
```

### 后端开发
```bash
source venv/bin/activate
python run.py    # 启动开发服务器
pytest           # 运行测试（如果有）
```

### 代码规范
- 遵循TypeScript严格模式
- 使用ESLint和Prettier
- 保持组件单一职责
- 添加适当的错误处理

## 📋 任务状态管理

| 状态 | 描述 | 可执行操作 |
|------|------|-----------|
| pending | 等待执行 | 开始、删除 |
| running | 正在执行 | 暂停、取消 |
| paused | 已暂停 | 继续、取消 |
| completed | 已完成 | 查看结果、删除 |
| failed | 执行失败 | 重试、删除 |

## 🤝 贡献指南

1. Fork项目并创建feature分支
2. 遵循现有代码风格和架构
3. 添加必要的测试和文档
4. 确保前后端API兼容性
5. 提交Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

## 🙋‍♂️ 支持

如有问题或建议，请创建 [Issue](../../issues) 或联系维护者。