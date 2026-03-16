# Bear Subscription 云部署指南

本文档介绍如何将 Bear Subscription 应用打包成 Docker 镜像并部署到各种云服务。

## 目录

- [Docker 镜像构建](#docker-镜像构建)
- [本地运行](#本地运行)
- [云平台部署](#云平台部署)
  - [Kubernetes 部署](#kubernetes-部署)
  - [Docker Compose 部署](#docker-compose-部署)
  - [阿里云容器服务](#阿里云容器服务)
  - [腾讯云容器服务](#腾讯云容器服务)
  - [AWS ECS/EKS](#aws-ecseks)
- [CI/CD 配置](#cicd-配置)
- [环境变量配置](#环境变量配置)
- [监控与日志](#监控与日志)

## Docker 镜像构建

### 本地构建镜像

```bash
# 构建镜像
docker build -t bear-subscription:latest .

# 构建并指定标签
docker build -t bear-subscription:v1.0.0 .

# 多平台构建（需要 buildx）
docker buildx build --platform linux/amd64,linux/arm64 -t bear-subscription:latest .
```

### 推送到镜像仓库

```bash
# 推送到 Docker Hub
docker tag bear-subscription:latest your-username/bear-subscription:latest
docker push your-username/bear-subscription:latest

# 推送到 GitHub Container Registry
docker tag bear-subscription:latest ghcr.io/your-org/bear-subscription:latest
docker push ghcr.io/your-org/bear-subscription:latest

# 推送到阿里云容器镜像服务
docker tag bear-subscription:latest registry.cn-hangzhou.aliyuncs.com/your-namespace/bear-subscription:latest
docker push registry.cn-hangzhou.aliyuncs.com/your-namespace/bear-subscription:latest
```

## 本地运行

### 使用 Docker Compose

```bash
# 创建 .env 文件
cp .env.example .env
# 编辑 .env 文件，填入必要的环境变量

# 启动服务
docker compose up -d

# 查看日志
docker compose logs -f

# 停止服务
docker compose down
```

### 直接使用 Docker

```bash
docker run -d \
  --name bear-subscription \
  -p 3000:3000 \
  -e NODE_ENV=production \
  -e SERVE_STATIC=true \
  -e JWT_SECRET=your-secret \
  -e SUPABASE_URL=your-supabase-url \
  -e SUPABASE_ANON_KEY=your-supabase-key \
  bear-subscription:latest
```

## 云平台部署

### Kubernetes 部署

#### 前置要求

- 已配置的 Kubernetes 集群
- kubectl 命令行工具
- 已配置的镜像仓库访问权限

#### 部署步骤

```bash
# 1. 修改配置文件中的镜像地址
# 编辑 deploy/kubernetes/deployment.yaml 中的 image 字段

# 2. 配置 Secrets
# 编辑 deploy/kubernetes/secret.yaml 填入实际的密钥值
# 或使用 External Secrets / Sealed Secrets

# 3. 修改 Ingress 配置
# 编辑 deploy/kubernetes/ingress.yaml 中的域名

# 4. 使用 kustomize 部署
kubectl apply -k deploy/kubernetes/

# 或者逐个部署
kubectl apply -f deploy/kubernetes/namespace.yaml
kubectl apply -f deploy/kubernetes/configmap.yaml
kubectl apply -f deploy/kubernetes/secret.yaml
kubectl apply -f deploy/kubernetes/deployment.yaml
kubectl apply -f deploy/kubernetes/service.yaml
kubectl apply -f deploy/kubernetes/ingress.yaml
kubectl apply -f deploy/kubernetes/hpa.yaml

# 5. 检查部署状态
kubectl get pods -n bear-subscription
kubectl get svc -n bear-subscription
kubectl get ingress -n bear-subscription
```

### Docker Compose 部署

适用于单机部署或小规模部署场景。

```bash
# 在服务器上
git clone <your-repo>
cd bear-subscription

# 配置环境变量
cp .env.example .env
vim .env

# 启动服务
docker compose up -d --build

# 配置反向代理（Nginx 示例）
# server {
#     listen 80;
#     server_name your-domain.com;
#     
#     location / {
#         proxy_pass http://localhost:3000;
#         proxy_http_version 1.1;
#         proxy_set_header Upgrade $http_upgrade;
#         proxy_set_header Connection 'upgrade';
#         proxy_set_header Host $host;
#         proxy_cache_bypass $http_upgrade;
#     }
# }
```

### 阿里云容器服务

#### ACK (容器服务 Kubernetes 版)

```bash
# 1. 配置阿里云 kubectl
aliyun cs GET /clusters/<cluster-id>/user-config > kubeconfig.yaml
export KUBECONFIG=kubeconfig.yaml

# 2. 创建镜像仓库密钥
kubectl create secret docker-registry aliyun-registry \
  --docker-server=registry.cn-hangzhou.aliyuncs.com \
  --docker-username=your-username \
  --docker-password=your-password \
  -n bear-subscription

# 3. 修改 deployment.yaml 添加 imagePullSecrets
# imagePullSecrets:
#   - name: aliyun-registry

# 4. 部署应用
kubectl apply -k deploy/kubernetes/
```

#### 容器服务（ACR + ACS）

使用阿里云容器镜像服务托管镜像，使用阿里云容器服务部署：

1. 在 ACR 创建镜像仓库
2. 配置 GitHub Actions 推送到 ACR
3. 在 ACS 创建应用，引用 ACR 镜像

### 腾讯云容器服务

#### TKE (腾讯云容器服务)

```bash
# 1. 配置腾讯云 kubectl
# 在 TKE 控制台下载 kubeconfig

# 2. 创建镜像仓库密钥
kubectl create secret docker-registry tencent-registry \
  --docker-server=ccr.ccs.tencentyun.com \
  --docker-username=your-username \
  --docker-password=your-password \
  -n bear-subscription

# 3. 部署应用
kubectl apply -k deploy/kubernetes/
```

### AWS ECS/EKS

#### EKS 部署

```bash
# 1. 配置 AWS CLI 和 eksctl
aws configure
eksctl get cluster

# 2. 更新 kubeconfig
aws eks update-kubeconfig --name your-cluster-name --region your-region

# 3. 创建 ECR 仓库
aws ecr create-repository --repository-name bear-subscription

# 4. 推送镜像到 ECR
aws ecr get-login-password --region your-region | docker login --username AWS --password-stdin your-account-id.dkr.ecr.your-region.amazonaws.com
docker tag bear-subscription:latest your-account-id.dkr.ecr.your-region.amazonaws.com/bear-subscription:latest
docker push your-account-id.dkr.ecr.your-region.amazonaws.com/bear-subscription:latest

# 5. 部署应用
kubectl apply -k deploy/kubernetes/
```

## CI/CD 配置

项目已配置 GitHub Actions 自动化流水线（`.github/workflows/ci-cd.yml`）：

### 流水线功能

1. **构建测试** - 每次 PR 和 push 触发
   - 类型检查 (`npm run check`)
   - 代码检查 (`npm run lint`)
   - 项目构建 (`npm run build`)

2. **Docker 构建** - push 到 main 分支时触发
   - 多平台构建 (amd64, arm64)
   - 自动推送到 GitHub Container Registry
   - 生成构建证明

3. **安全扫描** - Docker 构建后触发
   - Trivy 漏洞扫描
   - 上传扫描结果到 GitHub Security

### 配置步骤

1. 确保仓库设置中启用了 GitHub Actions
2. 配置必要的 Secrets（如需推送到其他镜像仓库）
3. 修改工作流文件中的镜像仓库地址

### 自定义镜像仓库

编辑 `.github/workflows/ci-cd.yml`：

```yaml
env:
  REGISTRY: your-registry.com
  IMAGE_NAME: your-namespace/bear-subscription
```

## 环境变量配置

### 必需的环境变量

| 变量名 | 说明 | 示例 |
|--------|------|------|
| `NODE_ENV` | 运行环境 | `production` |
| `PORT` | 服务端口 | `3000` |
| `SERVE_STATIC` | 是否服务静态文件 | `true` |
| `JWT_SECRET` | JWT 签名密钥 | `your-secret-key` |
| `SUPABASE_URL` | Supabase 项目 URL | `https://xxx.supabase.co` |
| `SUPABASE_ANON_KEY` | Supabase 匿名密钥 | `eyJhbGci...` |
| `OPENAI_API_KEY` | OpenAI API 密钥 | `sk-...` |

### 创建 .env 文件

```bash
cp .env.example .env
```

## 监控与日志

### 健康检查

应用提供健康检查端点：

```bash
curl http://localhost:3000/api/health
# 返回: {"success":true,"message":"ok"}
```

### 日志查看

```bash
# Docker Compose
docker compose logs -f app

# Kubernetes
kubectl logs -f deployment/bear-subscription -n bear-subscription
```

### 推荐的监控方案

1. **Prometheus + Grafana** - 指标监控
2. **ELK Stack / Loki** - 日志聚合
3. **Jaeger / Zipkin** - 链路追踪

## 故障排除

### 常见问题

1. **容器启动失败**
   ```bash
   # 检查日志
   docker logs bear-subscription
   kubectl logs -f deployment/bear-subscription -n bear-subscription
   ```

2. **健康检查失败**
   ```bash
   # 进入容器检查
   kubectl exec -it deployment/bear-subscription -n bear-subscription -- /bin/sh
   wget -O- http://localhost:3000/api/health
   ```

3. **数据库连接失败**
   - 检查 Supabase URL 和密钥配置
   - 确认网络连接正常

4. **镜像拉取失败**
   - 检查镜像仓库凭证配置
   - 确认镜像标签正确

## 安全建议

1. 使用 Secrets Manager 管理敏感信息
2. 启用 HTTPS/TLS
3. 配置网络策略限制访问
4. 定期更新基础镜像
5. 运行安全扫描
