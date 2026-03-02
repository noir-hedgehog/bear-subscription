# 🐻 小熊订阅开发对话 (BearSubscription Dev Log)

你好！看起来 IDE 的 Supabase 集成插件可能在反复提示连接。为了不打断开发流程，我们在这里通过 Markdown 沟通后续的开发计划和进度。

## 🎯 当前目标：迁移至真实 Supabase 数据库

既然已经连接了 Supabase（虽然 IDE 插件可能状态没同步），我们可以通过代码直接操作。

### ✅ 已完成
1.  **创建迁移文件**：`supabase/migrations/20240101_initial_schema.sql` 已生成。包含 `profiles`, `subscriptions`, `service_library` 等表结构定义。

### 🚀 待执行计划

请手动在 Supabase 控制台的 **SQL Editor** 中运行 `supabase/migrations/20240101_initial_schema.sql` 的内容，以创建数据库表。

接下来我将通过代码完成以下任务：

#### 1. 配置 Supabase 客户端
- [ ] 安装 `@supabase/supabase-js` (已安装)
- [ ] 创建 `src/lib/supabase.ts` 用于前端连接
- [ ] 创建 `api/utils/supabase.ts` 用于后端连接

#### 2. 改造认证系统 (Auth)
- [ ] 弃用 `api/db/users.json`
- [ ] 修改 `api/routes/auth.ts`，改为调用 `supabase.auth.signUp` 和 `signIn`
- [ ] 前端登录/注册页面对接新的 API

#### 3. 改造订阅管理 (CRUD)
- [ ] 修改 `api/routes/subscriptions.ts` (需新建)，实现对 `public.subscriptions` 表的增删改查
- [ ] 前端 `subscriptionStore` 对接真实 API

#### 4. 数据导入 (Seed Data)
- [ ] 编写脚本将 `service_library` 的初始数据（Netflix, Spotify 等）写入数据库

---

**您可以在这里回复我，或者直接让我开始执行“配置 Supabase 客户端”这一步。**
