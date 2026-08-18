# 🐻 小熊订阅 (BearSubscription) — 多智能体协作迭代计划

> 本文件是迭代计划与协作协议的**唯一事实来源**（source of truth）。
> 各 Agent 开工前先读本文件 + `DEV_LOG.md` + `DEPLOY.md`，并在 `DEV_LOG.md` 中追加进度。

> ⚠️ **2026-08-18 架构转向**：Supabase 项目域名在公共 DNS 无法解析（可能已删除），
> 已决定**移除 Supabase**，全面改为本地后端 API + JSON 文件存储（详见 `DEV_LOG.md` 最新会话记录）。
> 下方第 1、3 节中与 Supabase 相关的技术债/迭代项已按新架构调整。

## 0. 项目现状快照（2026-08-18 已更新）

| 层 | 现状 |
|---|---|
| 前端 | React 18 + TS + Vite 6 + Tailwind + Zustand + i18n(zh/en) + recharts。页面：Dashboard / Subscriptions / NewSubscription / **Templates(新)** / Recommendations / Analytics / AIImport / Profile / Login / Register |
| 前端数据 | 本地后端 API：`authStore` 调 `/api/auth`（JWT 存 localStorage）；`subscriptionStore` 调 `/api/subscriptions`；`templateStore` 调 `/api/templates` |
| 后端 | Express + tsx（`:3002`）：`/api/auth`（users.json + bcrypt + JWT）、`/api/subscriptions`（subscriptions.json CRUD + requireAuth）、`/api/templates`（templates.json CRUD + requireAuth）、`/api/health`；Vercel 入口 `api/index.ts` |
| 数据库 | 本地 JSON 文件（`api/db/users.json` + `api/db/subscriptions.json` + `api/db/templates.json`），无外部依赖（Supabase 已移除） |
| 订阅模型 | 8 种计费周期（周/月/季/半年/年 + 连续包月/季/年），续费提醒字段（reminder_enabled / reminder_days_before），日期运算工具 `src/lib/cycle.ts` |
| 种子 | `scripts/seed_local.ts`（`npm run db:seed`）创建预览账号 + 8 条演示订阅 |
| 依赖 | `openai`、`multer` 已安装但**未使用**（AIImport 是静态占位页） |
| 部署 | Dockerfile + docker-compose + vercel.json 已配置 |

## 1. 关键发现 / 技术债（迭代输入）

1. ~~**双认证体系**~~ ✅ 已解决（2026-08-18）：统一为本地后端 `/api/auth`（users.json + bcrypt + JWT），前端 `authStore` 已切换；Supabase 相关代码已全部移除。
2. ~~**后端无订阅 CRUD**~~ ✅ 已解决：`api/routes/subscriptions.ts`（subscriptions.json CRUD + requireAuth）已创建并通过全链路验证。
3. ~~**RLS 不完整**~~ ✅ 已解决（随 Supabase 移除而失效）：本地 JSON 存储无 RLS 概念。
4. ~~**service_library 无种子数据**~~ ✅ 已解决：服务目录不再入库，前端 `src/constants/services.ts` 为唯一来源（`scripts/seed_local.ts` 直接使用）。
5. ~~**类型与存储不一致**~~ ✅ 已解决（2026-08-18）：`Subscription` 类型已移除 `benefits`/`usage_stats` 字段（`Benefit`/`UsageStats` 接口留存但未使用，可后续清理）；新增 `reminder_enabled`/`reminder_days_before` 字段。
6. **安全**（遗留）：`.env` 仍被提交进 git（现已无敏感 key，但含 `JWT_SECRET`）——需 gitignore + 生产轮换密钥；`JWT_SECRET` 已环境化但有默认值。
7. **AI 功能未实现**（遗留）：`openai` 依赖闲置，AIImport / Recommendations 均无实际逻辑。
8. **无测试**（遗留）：未引入测试框架；无 CI。
9. **文档缺失**（遗留）：README 是脚手架模板。
10. **订阅编辑页缺失**（遗留）：列表页有编辑入口 UI 但未接真实编辑流程。

## 2. 多智能体协作模型

### 2.1 角色分工（Agent Roster）

| Agent | 代号 | 职责 | 主要代码域 |
|---|---|---|---|
| 编排者（本会话） | ORCH | 拆任务、排期、验收、冲突仲裁 | 全局 |
| 后端/平台 Agent | BACK | API 路由、认证统一、业务逻辑 | `api/` |
| 数据 Agent | DATA | 种子数据、类型对齐、JSON 存储规范 | `scripts/`、`src/types/`、`api/utils/` |
| 前端 Agent | FRONT | 页面、store、组件、i18n | `src/` |
| AI Agent | AI | openai 集成、推荐生成、智能导入 | `api/routes/ai*`、`src/pages/AIImport.tsx` |
| 质量 Agent | QA | 测试、验收冒烟、回归 | 测试文件、`DEV_LOG.md` |
| 运维 Agent | OPS | Docker/Vercel、CI、密钥与安全、性能 | Dockerfile、`vercel.json`、CI 配置 |

### 2.2 协作协议

- **分支策略**：每个 Agent 在 `feat/<迭代号>-<agent代号>-<功能>` 分支开发，完成后提 PR 合并 `main`；不直接 push main。
- **进度同步**：每个迭代结束在 `DEV_LOG.md` 追加「已完成 / 阻塞 / 下一步」；`ITERATION_PLAN.md` 只由 ORCH 修改。
- **接口先行**：跨 Agent 依赖的接口（API 契约、表结构）先写进本文件或 `api/` 下的接口文档，再各自实现。
- **验收门（DoD）**：每迭代结束需满足 —— `npm run check` 无错、`npm run lint` 通过、QA 冒烟报告、功能演示。
- **网络约束**：沙箱内 `*.supabase.co` 不可达（代理 SNI 阻断）。凡需连真实 Supabase 的步骤（执行迁移、seed、AI 调用）标记为「需联网环境执行」，在用户浏览器/本机验证。

## 3. 迭代计划

### ✅ Iteration 0 — 环境基线（已完成）
- **BACK/ORCH**：clone、`npm install`（沙箱内用 `.npm-cache/`）、`tsc --noEmit` 通过、双服务启动验证
- **结果**：Vite `:5173`（全页面编译 200）+ Express `:3002`（health OK，register→login→me 全链路通过）+ 代理链 `:5173/api/*` 正常
- **遗留**：Supabase 相关流程因网络未验证

### ✅ Iteration 1 — 数据层 & 认证统一（已于 2026-08-18 完成，方向调整为「移除 Supabase」）
- **BACK**：认证统一到 `/api/auth`（users.json + bcrypt + JWT，JWT_SECRET 环境化）；新建 `api/routes/subscriptions.ts`（subscriptions.json CRUD + requireAuth）并挂载
- **DATA**：`scripts/seed_local.ts`（`npm run db:seed`）创建预览账号 + 8 条演示订阅（日期动态）
- **QA**：认证 + 订阅 CRUD API 用例全链路通过（register→login→me→增删改查）
- **DoD**：`/api/auth`、`/api/subscriptions` 全绿 ✅；`npm run check` / `lint` / `build` 通过 ✅

### ✅ Iteration 2 — 三大功能迭代（2026-08-18 完成，用户需求驱动）
- **BACK**（子代理）：`api/utils/templateDb.ts` + `api/routes/templates.ts`（模板 CRUD，用户隔离）；`subscriptions.ts` 校验扩展（8 种周期 + 提醒字段）
- **FRONT/DATA**：`BillingCycle` 8 周期类型契约（src/types ↔ api 同步）；`src/lib/cycle.ts` 日期/成本工具；`Templates.tsx` 管理页；`NewSubscription` 模板选择器 + 周期分组表单 + 提醒设置；`Subscriptions` 列表新周期标签 + 扣款/到期徽标；`Dashboard` 全周期月均成本 + 即将扣款/到期组件 + 通知授权；顶栏铃铛提醒下拉；`useRenewalNotifications` 浏览器通知（去重）
- **QA**：tsc/eslint/build ✅；API 全链路 curl（模板 CRUD、连续周期强制 auto_renew、400/401、用户隔离）✅；周期日期运算单测（8 周期 end_date、月末边界、下次扣款日、提醒窗口）✅
- **DoD**：✅ 三项功能全部落地并通过验证

### 🎯 Iteration 3 — 订阅编辑页 & 数据分析
- **FRONT**：订阅编辑页（复用 NewSubscription 表单，PUT /api/subscriptions/:id）；空状态/错误态/loading 完善
- **FRONT/DATA**：Analytics 接通真实数据（recharts 已有；按周期折算月成本）
- **QA**：浏览器端到端冒烟（注册→模板建单→编辑→删除→仪表盘提醒）
- **DoD**：编辑链路可用；Analytics 展示真实统计

### 🎯 Iteration 4 — AI 功能
- **FRONT/DATA**：Recommendations 页生成真实推荐（可先基于 subscriptions 本地规则生成）
- **AI**：`/api/ai/import`（openai 解析截图/文本→结构化订阅）；AIImport 页接真实接口
- **QA**：AI 解析准确率抽样
- **DoD**：AI Import 全流程可用（需联网与 OPENAI_API_KEY）

### 🎯 Iteration 5 — 安全与工程化
- **OPS**：`.env` gitignore + `JWT_SECRET` 生产轮换；Docker 镜像本地构建验证；Vercel 预检；CI（lint + check + build + 测试）；引入 vitest 与首批单测
- **QA**：安全清单（密钥泄露扫描）与测试覆盖报告
- **DoD**：CI 全绿；`.env` 不再进版本库

### 🎯 Iteration 6 — 打磨与发布
- **DOCS/FRONT**：README 重写（真实项目文档）；i18n key 完整性检查（en/zh）；响应式与性能走查
- **OPS**：生产构建 `npm run build` + Docker 部署演练
- **DoD**：可交付 —— 文档齐全、部署可复现、演示通过

## 4. 待确认事项（需用户拍板）
1. ~~数据链路取向~~ ✅ 已决策（2026-08-18）：**本地后端 API + JSON 文件存储**，Supabase 已移除。
2. ~~`benefits`/`usage_stats`~~ ✅ 已决策（2026-08-18）：从 `Subscription` 类型移除（接口留存未用）。
3. AI 功能接入哪个模型（openai 已装，需 `OPENAI_API_KEY`）？
4. 浏览器通知是否要（可选）Service Worker 版本（页面关闭后也能提醒）？
