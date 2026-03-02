# 部署指南 (Deployment Guide)

本项目支持多种部署方式，您可以根据自己的需求选择。

## 1. Docker 部署 (推荐)

最简单的部署方式是使用 Docker。

### 前置条件
- 安装 Docker 和 Docker Compose。
- 获取 Supabase 的 `SUPABASE_URL` 和 `SUPABASE_ANON_KEY`。

### 步骤
1. 复制 `.env.example` 为 `.env` 并填入配置：
   ```bash
   cp .env.example .env
   # 编辑 .env 文件，填入您的 Supabase URL 和 Key
   ```

2. 构建并启动容器：
   ```bash
   docker-compose up -d --build
   ```

3. 访问应用：
   打开浏览器访问 `http://localhost:3000`。

## 2. 传统服务器部署 (Node.js)

如果您不想使用 Docker，可以直接在服务器上运行 Node.js。

### 前置条件
- 安装 Node.js (v18+)
- 安装 npm

### 步骤
1. 克隆代码并安装依赖：
   ```bash
   npm install
   ```

2. 构建前端：
   ```bash
   npm run build
   ```

3. 配置环境变量：
   ```bash
   cp .env.example .env
   # 编辑 .env 文件
   # 确保设置 NODE_ENV=production 和 SERVE_STATIC=true
   ```

4. 启动服务：
   ```bash
   npm start
   ```
   或者使用 pm2 管理进程：
   ```bash
   npm install -g pm2
   pm2 start npm --name "bear-subscription" -- start
   ```

## 3. Vercel 部署

本项目已针对 Vercel 优化，可以直接导入 Vercel 部署。
确保在 Vercel 后台设置环境变量 `SUPABASE_URL` 和 `SUPABASE_ANON_KEY`。
无需额外配置，`api/index.ts` 会作为 Serverless Function 的入口。
