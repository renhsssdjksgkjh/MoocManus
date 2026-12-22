# MoocManus - 通用 AI Agent 系统

MoocManus 是一个通用的 AI Agent 系统，支持完全私有化部署，使用 A2A + MCP 连接 Agent/Tool，同时支持在沙箱中运行各种内置工具和操作。

## 项目结构

```
mooc-manus/
├── api/                                # 后端 API 服务（FastAPI + Python 3.12）
│   ├── app/
│   │   ├── application/                # 应用层：编排领域服务、实现具体业务用例
│   │   │   ├── errors/                 # 应用层自定义异常
│   │   │   └── services/               # 应用服务（agent/app_config/file/session/status）
│   │   ├── domain/                     # 领域层：核心业务模型与抽象接口，不依赖具体框架
│   │   │   ├── external/               # 外部能力的抽象接口（llm/sandbox/browser/search/task/message_queue/file_storage/json_parser/health_checker）
│   │   │   ├── models/                 # 领域模型（session/file/message/event/plan/memory/tool_result/app_config/search/health_status）
│   │   │   ├── repositories/           # 仓储接口与工作单元（UoW）定义
│   │   │   └── services/               # 领域服务
│   │   │       ├── agents/             # Agent 实现（base 基类、planner、react）
│   │   │       ├── flows/              # 执行流程编排（base、planner_react）
│   │   │       ├── prompts/            # 提示词模板（system/planner/react，en 为英文版本）
│   │   │       └── tools/              # 内置工具（browser/shell/file/search/mcp/a2a/message/tool）
│   │   ├── infrastructure/             # 基础设施层：外部接口与技术组件的具体实现
│   │   │   ├── external/               # 外部能力实现
│   │   │   │   ├── browser/            # Playwright 浏览器自动化（含辅助 JS 脚本）
│   │   │   │   ├── file_storage/       # 腾讯云 COS 文件存储实现
│   │   │   │   ├── health_checker/     # Postgres / Redis 健康检查
│   │   │   │   ├── json_parser/        # LLM 返回 JSON 的修复与解析
│   │   │   │   ├── llm/                # OpenAI 兼容协议的大模型客户端
│   │   │   │   ├── message_queue/      # 基于 Redis Stream 的消息队列
│   │   │   │   ├── sandbox/            # Docker 沙箱容器管理
│   │   │   │   ├── search/             # 必应搜索实现
│   │   │   │   └── task/               # 基于 Redis Stream 的任务队列
│   │   │   ├── logging/                # 日志系统初始化与配置
│   │   │   ├── models/                 # SQLAlchemy ORM 模型（session/file/base）
│   │   │   ├── repositories/           # 仓储实现（数据库仓储、文件配置仓储、DB UoW）
│   │   │   └── storage/                # 基础存储客户端（Postgres / Redis / COS）
│   │   ├── interfaces/                 # 接口层：对外暴露 HTTP API
│   │   │   ├── endpoints/              # 路由定义（status/app_config/file/session）
│   │   │   ├── errors/                 # 全局异常处理器
│   │   │   ├── middleware/             # 中间件目录（预留）
│   │   │   ├── schemas/                # 请求/响应 Pydantic 模型
│   │   │   └── service_dependencies.py # FastAPI 依赖注入
│   │   └── main.py                     # 应用入口（lifespan、数据库迁移、路由注册）
│   ├── alembic/
│   │   └── versions/                   # 数据库迁移脚本
│   ├── core/                           # 核心配置（config.py 读取 .env 环境变量）
│   ├── tests/                          # 测试代码
│   │   └── app/interfaces/endpoints/   # 接口层测试（如状态接口）
│   ├── alembic.ini                     # Alembic 迁移配置
│   ├── config.yaml                     # 应用配置（LLM、Agent、MCP、A2A）
│   ├── .env.example                    # 环境变量示例
│   ├── requirements.txt / pyproject.toml / uv.lock  # Python 依赖声明与锁定
│   ├── dev.sh / run.sh                 # 后端启动脚本（开发 / 生产）
│   └── Dockerfile                      # 后端容器镜像构建文件
├── ui/                                 # 前端服务（Next.js 16 + React 19 + TypeScript）
│   ├── public/                         # 静态资源（图标等）
│   ├── src/
│   │   ├── app/                        # Next.js App Router 页面（layout、首页、sessions/[id] 会话详情）
│   │   ├── components/                 # 业务组件（聊天输入/消息、会话列表、文件预览、VNC 等）
│   │   │   ├── tool-use/               # 各类工具调用结果的展示组件（bash/browser/file/search/mcp/a2a/message）
│   │   │   └── ui/                     # 基础 UI 组件（Radix UI + Tailwind 封装）
│   │   ├── config/                     # 前端应用配置（app.config.ts）
│   │   ├── hooks/                      # 自定义 Hooks（会话列表、会话详情、移动端适配）
│   │   ├── lib/
│   │   │   ├── api/                    # 后端接口封装（fetch、session、file、config、types）
│   │   │   └── session-events.ts / utils.ts  # SSE 事件处理与通用工具函数
│   │   └── providers/                  # React Context Provider（会话状态管理）
│   ├── docs/design/                    # 页面设计稿（图片）
│   ├── .cursor/                        # Cursor 编辑器规则配置
│   ├── next.config.ts / tsconfig.json / postcss.config.mjs / eslint.config.mjs / components.json
│   ├── package.json / package-lock.json # 前端依赖声明与锁定
│   └── Dockerfile                      # 前端容器镜像构建文件
├── sandbox/                            # 沙箱服务（Docker 容器：Ubuntu + Chrome + VNC）
│   ├── app/
│   │   ├── core/                       # 沙箱配置与中间件
│   │   ├── interfaces/                 # 接口层
│   │   │   ├── endpoints/              # 沙箱接口（file/shell/supervisor 等）
│   │   │   ├── errors/                 # 异常定义与处理
│   │   │   └── schemas/                # 请求/响应 Pydantic 模型
│   │   ├── models/                     # 领域模型（file/shell/supervisor）
│   │   ├── services/                   # 服务实现（file/shell/supervisor）
│   │   └── main.py                     # 沙箱服务入口
│   ├── .devops/                        # 沙箱部署相关配置（Dockerfile、docker-compose）
│   ├── supervisord.conf                # 进程管理配置（Chrome、VNC、FastAPI 等）
│   ├── pyproject.toml / requirements.txt / uv.lock  # Python 依赖声明与锁定
│   └── Dockerfile / README.md          # 沙箱镜像构建文件与说明
├── nginx/                              # Nginx 网关配置
│   ├── nginx.conf                      # 全局配置
│   └── conf.d/                         # 站点配置（反向代理前端、后端 API 等）
│       └── default.conf
├── .claude/                            # Claude Code 本地配置
├── docker-compose.yml                  # Docker Compose 编排（Postgres/Redis/Sandbox/API/UI/Nginx）
├── .gitignore                          # Git 忽略规则
├── .env                                # 根目录环境变量配置（需自行创建，供 docker compose 使用）
└── README.md                           # 项目说明文档
```

## 快速部署

### 前置要求

- Docker >= 20.10
- Docker Compose >= 2.0

### 一键部署

1. **配置环境变量**

   项目根目录下的 `.env` 文件包含所有配置项，请根据实际情况修改：

   ```bash
   # 必须修改的配置
   COS_SECRET_ID=your_cos_secret_id_here       # 腾讯云 COS SecretId
   COS_SECRET_KEY=your_cos_secret_key_here     # 腾讯云 COS SecretKey
   COS_BUCKET=your_cos_bucket_here             # COS 存储桶名称

   # 可选修改
   POSTGRES_PASSWORD=postgres                   # 数据库密码
   NGINX_PORT=8088                              # 对外访问端口
   ```

2. **配置 AI 模型**

   修改 `api/config.yaml` 中的 LLM 配置：

   ```yaml
   llm_config:
     base_url: https://api.deepseek.com/
     api_key: your_api_key_here
     model_name: deepseek-reasoner
   ```

3. **启动所有服务**

   ```bash
   docker compose up -d --build
   ```

4. **访问系统**

   打开浏览器访问 `http://your-server-ip:8088`

### 服务架构

```
                    ┌─────────────┐
     Port 8088      │   Nginx     │
   ─────────────────►  (Gateway)  │
                    └──────┬──────┘
                           │
              ┌────────────┴────────────┐
              │ /                       │ /api
              ▼                         ▼
       ┌─────────────┐          ┌─────────────┐
       │  Next.js UI │          │  FastAPI     │
       │  (Port 3000)│          │  (Port 8000) │
       └─────────────┘          └──────┬──────┘
                                       │
                    ┌──────────────────┼──────────────────┐
                    │                  │                   │
                    ▼                  ▼                   ▼
             ┌───────────┐     ┌───────────┐       ┌───────────┐
             │ PostgreSQL│     │   Redis   │       │  Sandbox  │
             │(Port 5432)│     │(Port 6379)│       │ (VNC/HTTP)│
             └───────────┘     └───────────┘       └───────────┘
```

### 容器列表

| 容器名称 | 服务 | 说明 |
|---------|------|------|
| manus-nginx | Nginx | 反向代理网关，唯一对外暴露端口 |
| manus-ui | Next.js | 前端 UI 服务 |
| manus-api | FastAPI | 后端 API 服务 |
| manus-postgres | PostgreSQL | 数据库 |
| manus-redis | Redis | 缓存 |
| manus-sandbox | Sandbox | 沙箱环境（Chrome + VNC） |

### 常用命令

```bash
# 启动所有服务（后台运行）
docker compose up -d --build

# 查看所有服务状态
docker compose ps

# 查看服务日志
docker compose logs -f              # 所有服务
docker compose logs -f manus-api    # 仅 API 服务
docker compose logs -f manus-ui     # 仅 UI 服务

# 重启单个服务
docker compose restart manus-api

# 停止所有服务
docker compose down

# 停止并清除数据卷（谨慎操作）
docker compose down -v
```

### 启用 HTTPS

1. 将 SSL 证书放入 `nginx/ssl/` 目录：
   - `fullchain.pem`（证书链）
   - `privkey.pem`（私钥）

2. 修改 `nginx/conf.d/default.conf`，取消 SSL server 块注释

3. 修改 `docker-compose.yml`，取消 443 端口映射注释

4. 重启 Nginx：
   ```bash
   docker compose restart manus-nginx
   ```

## 本地开发

各子项目的本地开发说明请参考对应目录下的 README：

- [API 服务](./api/README.md)
- [前端 UI](./ui/README.md)
- [沙箱服务](./sandbox/README.md)
