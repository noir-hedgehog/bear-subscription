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

## 📌 2026-08-18 会话记录：Supabase 状态核查 + 数据初始化准备

### 核查结论
1. **前端仍直连 Supabase**：`.env` 配置 `VITE_SUPABASE_URL=https://ypadyzadwctvtkfkiedj.supabase.co` + anon key；`authStore` 走 `supabase.auth`（GoTrue），`subscriptionStore` 走 `supabase.from('subscriptions')`（PostgREST + RLS）。注册/登录页面均直连 Supabase。
2. **后端 `/api/auth`（users.json + 自签 JWT）已不被前端使用** —— grep 确认前端无任何 `/api/auth` 调用，属遗留代码（ITERATION_PLAN 技术债 #1）。
3. **网络约束复现**：沙箱代理对 `*.supabase.co` 做 SNI/TLS 阻断（`curl` TLS EOF；`supabase.com`/`api.supabase.com` 可通，`*.supabase.co` 子域不可达）。公网 DoH 查询项目子域返回 NXDOMAIN，但对照组（其他项目 ref）同样 NXDOMAIN，**无法据此判断项目是否存活**；迁移 SQL 是否已在项目上执行也无法在沙箱内验证（ITERATION_PLAN 已知限制）。

### 本轮产出（数据初始化工具包，幂等）
| 文件 | 作用 | 运行方式 |
|---|---|---|
| `supabase/seed.sql` | 建表(幂等)+补齐 RLS+27 个预置服务+8 条优惠+演示订阅/推荐 | Supabase Dashboard → SQL Editor 全选运行 |
| `scripts/seed.ts` | 与 seed.sql 等价的 TS 脚本（service role），含创建预览账号 | `npm run db:seed`（需联网） |
| `scripts/create_test_user.ts` | 仅创建预览账号 | `npm run db:test-user`（需联网） |

- `package.json` 新增 `db:seed` / `db:test-user` 脚本
- `npm run check` 通过；seed 脚本单独 tsc 通过；沙箱内 dry-run 验证错误处理路径正常

### 预览账号（待执行后生效）
- 邮箱 `test@example.com` / 密码 `password123`（email_confirm=true，登录页可直接登录）

### 待用户在联网环境执行
1. Supabase SQL Editor 运行 `supabase/seed.sql`（若表已建好，重复运行安全）
2. 本机 `npm run db:seed`（会自动建预览账号 + 全部种子数据）
3. 登录页用预览账号登录，验证 Dashboard/Subscriptions 有演示数据

---

## 🔄 2026-08-18 会话记录：移除 Supabase，全面迁移为本地自托管

### 背景
上一轮确认 Supabase 项目 `ypadyzadwctvtkfkiedj` 的域名在公共 DNS 无法解析（4 个独立解析器 NXDOMAIN），项目可能已删除或遭遇 Supabase 已知 DNS 故障。用户决定**彻底移除 Supabase 依赖**，改为本地后端 API + JSON 文件存储（与既有 `users.json` 模式一致）。

### 已完成（全部验证通过）
**后端（Express :3002，数据存 `api/db/*.json`）**
- 新增 `api/utils/subscriptionDb.ts`：订阅 JSON 存储（增删改查，含用户隔离）
- 新增 `api/utils/auth.ts`：`requireAuth` JWT 中间件
- 新增 `api/routes/subscriptions.ts`：订阅 CRUD（GET/POST/PUT/DELETE，需登录）
- `api/app.ts` 挂载 `/api/subscriptions`；`api/routes/auth.ts` 的 `JWT_SECRET` 改为环境变量
- 认证沿用既有 `/api/auth`（register/login/me，users.json + bcrypt + JWT）

**前端（不再直连任何外部服务）**
- 删除 `src/lib/supabase.ts`，新增 `src/lib/api.ts`（fetch 封装 + Bearer token + localStorage）
- `authStore` 改为调用 `/api/auth`（login/register/me/signOut）
- `subscriptionStore` 改为调用 `/api/subscriptions`
- Login / Register / Profile 适配新用户结构与即时注册（注册成功直接进首页）

**清理**
- 删除 `@supabase/supabase-js` 依赖、`supabase/` 目录、`scripts/seed.ts`、`scripts/create_test_user.ts`
- `.env` / `.env.example` 移除 Supabase 配置，新增 `JWT_SECRET`

**种子与预览**
- 新增 `scripts/seed_local.ts`（`npm run db:seed`）：创建预览账号 + 8 条动态日期演示订阅
- ✅ 已验证：注册 → 登录 → /me → 订阅增删改查全链路；预览账号 `test@example.com / password123` 登录返回 8 条订阅

### 验证结果
- `npm run check`（tsc）✅ / `eslint` ✅ / `npm run build` ✅
- 后端 nodemon 已自动热加载新路由，`/api/subscriptions` 401/CRUD 全部符合预期

### 当前架构
```
浏览器 (localhost:5173, Vite)
   └─ /api/* (vite proxy) → Express :3002
        ├─ /api/auth          → api/db/users.json (bcrypt + JWT)
        └─ /api/subscriptions → api/db/subscriptions.json
```



---

## 🔄 2026-08-18 会话记录：三大功能迭代（模板管理 / 计费周期扩展 / 续费提醒）

### 背景
用户确认：后续不用 Supabase（旁边会话已移除）；新增三个功能。

### ✅ 已完成（全部验证通过）

**1. 订阅模板管理（用户自建）**
- 后端：`api/utils/templateDb.ts`（`api/db/templates.json` 存储）+ `api/routes/templates.ts`（CRUD，用户隔离，requireAuth）
- 前端：`src/store/templateStore.ts` + `src/pages/Templates.tsx`（列表/新建/编辑/删除，卡片式）
- 新建订阅页 `NewSubscription.tsx` 顶部新增「从模板选择」横滑区，点击一键填充表单
- 导航新增「订阅模板」入口（`MainLayout`），路由 `/templates`

**2. 计费周期扩展（8 种）**
- 单次周期：按周 / 按月 / 按季 / 按半年 / 按年
- 连续周期（自动续费）：连续包月 / 连续包季 / 连续包年 —— 选择后自动续费强制开启
- 共享契约：`src/types/index.ts` 的 `BillingCycle` 与 `api/utils/subscriptionDb.ts` 同步
- 日期运算工具 `src/lib/cycle.ts`（date-fns）：周期推进、期末推算、下次扣款日、月均成本折算（周×30/7、季÷3、半年÷6、年÷12）
- 表单按 optgroup 分组展示；列表页、仪表盘全部接入新周期

**3. 续费提醒（即将扣款 + 即将到期）**
- 订阅新增字段：`reminder_enabled`（默认 true）、`reminder_days_before`（默认 3，可选 1/2/3/5/7/14 天）
- `nextChargeDate()`：自动续费/连续周期按周期推算下次扣款日；非自动续费用到期日
- `getUpcomingEvents()`：生成「扣款(charge)/到期(expiry)」事件，按各自提醒窗口过滤、日期排序
- 仪表盘：新增「即将扣款/到期」组件 + 提醒数量统计卡 + 通知授权横幅
- 顶栏铃铛下拉：实时提醒列表（3 天内标红）
- 浏览器通知 `src/hooks/useRenewalNotifications.ts`：Notification API，按 (订阅ID+日期) 去重，每天最多一次
- 兼容旧数据：`reminder_enabled === undefined` 按开启处理

### 验证结果
- `npm run check`（tsc）✅ / `eslint` ✅ / `npm run build` ✅（仅存量 chunk 体积警告）
- API 全链路 curl 实测：模板 CRUD、连续周期强制 auto_renew、非法周期 400、无 token 401、用户隔离 ✅
- 周期日期运算单元测试（tsx 脚本）：8 种周期 end_date、月末边界、下次扣款日、提醒窗口过滤全部通过 ✅
- 测试数据已清理（仅保留 seed 的 8 条演示订阅）

### 当前架构（本地自托管，无外部依赖）
```
浏览器 (localhost:5173, Vite)
   └─ /api/* (vite proxy) → Express :3002
        ├─ /api/auth          → api/db/users.json (bcrypt + JWT)
        ├─ /api/subscriptions → api/db/subscriptions.json
        └─ /api/templates     → api/db/templates.json
```

### 待办/后续
- 模板数据需用户自行建立（模板页面已就绪）
- 订阅「编辑」页尚未接入（列表页编辑按钮仍为占位，可与模板管理同迭代完成）
- 浏览器通知需用户点击「开启通知」授权（Dashboard 横幅）

---

## 🐛 2026-08-18 故障记录：白屏（Vite 残留依赖缓存）

### 现象
访问 http://localhost:5173 白屏，控制台报模块加载失败。

### 根因
旁边会话移除 `@supabase/supabase-js` 后，Vite 依赖预构建缓存 `node_modules/.vite/deps/` 仍残留 `@supabase_supabase-js.js`。
Vite 启动/变更检测时尝试重新校验该缓存依赖 → ENOENT → 依赖优化失败 → 模块加载中断 → 白屏。

### 修复（已验证）
```bash
# 停掉 dev 服务后
rm -rf node_modules/.vite node_modules/.cache
npm run dev   # 重启，Vite 重新预构建（不再包含 supabase）
```
- ✅ Vite 6.4.1 ready；全页面模块 200；API :3002 健康
- 教训：**删除依赖后必须清 Vite 缓存重启**，否则旧依赖的预构建残留会白屏

---

## 🔄 2026-08-18 会话记录：内置 AI 模板 + 分类扩展

### 背景
用户要求：① 把国内常见 AI 订阅加入订阅模板；② 订阅/订阅模板增加分类。

### ✅ 已完成（全部验证通过）

**1. 内置系统模板（13 个国产 AI 订阅）**
- 新增 `api/utils/systemTemplates.ts`：13 个内置模板（豆包专业版 ¥68、千问办公会员 ¥19、Kimi ¥20、智谱清言 ¥30、讯飞星火 ¥29、腾讯元宝 ¥25、秘塔AI ¥20、海螺AI ¥30、纳米AI ¥19.9、天工AI ¥29.9、即梦AI ¥25、文小言 ¥19.9、Monica ¥20，均连续包月）
  - 价格依据：豆包专业版 68 元/月、千问办公会员 19 元/月起为官方公开价（web 检索确认），其余为市场参考价（价格变动频繁，可复制为自定义模板调整）
- 后端机制：`templateDb.getTemplatesForUser()` = 系统模板 + 用户模板；GET 合并返回（带 `is_system` 标记）；PUT/DELETE 系统模板 → 403（只读）
- 前端：Templates 页按分类分组展示，系统模板带「内置」徽标、无编辑/删除按钮；新建订阅页模板选择器自动包含系统模板

**2. 分类扩展**
- `CATEGORIES` 新增 `AI`（人工智能）分类，订阅表单/模板表单/列表展示自动生效
- 订阅列表新增分类筛选下拉（全部分类/按分类过滤）
- i18n zh/en 补齐：categories.AI、templates.builtin、allCategories、emptyFiltered

### 验证结果
- tsc / eslint / build ✅
- API：GET 返回 13 系统模板 ✅；PUT/DELETE 系统模板 403 ✅；自定义模板（AI 分类）CRUD 正常 ✅；用户隔离保持 ✅
- 前端模块全部编译 200 ✅

### 说明
- DeepSeek 官方为按量计费、无订阅会员，未纳入模板
- 价格会随市场变动，建议复制系统模板为自己的模板后按需调整（新建订阅时也可直接改价格）

---

## 🔄 2026-08-18 会话记录：模板档位 + 仪表盘月费/日费设置

### 背景
用户要求：① 模板支持多档位（同一服务不同套餐，如连续包月/包季价格不同）；② Dashboard 支出可切换折算为月费或日费（设置里配置）。

### ✅ 已完成（全部验证通过）

**1. 模板档位（plans）**
- 契约：`TemplatePlan { label, price, billing_cycle, reminder_days_before? }`（src/types ↔ api/templateDb 同步）；`SubscriptionTemplate` 新增可选 `plans[]`
- 后端：`templateDb` 透传 plans；`routes/templates.ts` 校验 plans 结构（label 非空、price≥0、周期合法、提醒天数 1-30）；系统模板豆包/千问补 3 档示范（连续包月 ¥68/¥19、连续包季 ¥178/¥49、连续包年 ¥648/¥168，参考价）
- 前端：Templates 页卡片显示档位标签，表单支持动态编辑档位（添加/删除行：名称+价格+周期）；新建订阅页模板选择器带档位选择 chips（选中档位自动填充价格/周期/提醒天数）
- 其余 11 个系统模板保持单档，可在模板管理页自行添加档位

**2. 仪表盘月费/日费切换**
- 新增 `src/store/settingsStore.ts`（zustand persist → localStorage `bearsub_settings`，默认月费）
- `src/lib/cycle.ts` 新增 `toDailyCost`（月费 ÷ 30）
- Dashboard 支出卡按设置显示「每月总支出 ¥xx /月」或「每日支出 ¥xx /天」
- Profile 页「偏好设置」区落地为月费/日费单选按钮（此前为占位行）

### 验证结果
- tsc / eslint / build ✅
- API：豆包/千问 plans 返回 ✅；自定义模板带 plans CRUD ✅；非法 plans（负价/空 label）400 ✅
- 折算数值抽查：年付¥120→月¥10→日¥0.33；周付¥7→月¥30→日¥1.00 ✅
- 前端模块全部编译 200 ✅

---

## 🔄 2026-08-18 会话记录：模板套餐改为通用树状结构

### 背景
用户指出档位是二维的（基础版/进阶版/Max × 包月/包季/包年折扣），并建议直接用树状结构以支持任意组合。

### ✅ 已完成（全部验证通过）

**选择树（options）取代扁平档位**
- 契约：`TemplateNode { label, price?, billing_cycle?, reminder_days_before?, children? }`（任意层级）
  - 叶子节点（无 children）：必须含 price + billing_cycle，是实际可选的方案
  - 分组节点（children 非空）：任意嵌套，如 基础版 → 包月/包季/包年
- 后端：`routes/templates.ts` 递归校验（叶子必须价格+周期合法、label 非空、深度上限 5 层防滥用）；`templateDb` 透传 options
- 系统模板：豆包（基础版/进阶版/Max × 包月¥30/68/128、包季¥78/178/328、包年¥288/648/1188）、千问（标准版/专业版 × 3 周期）改为树结构，其余保持单档

**前端**
- 模板管理页：卡片递归渲染选择树摘要（分组 › 叶子 ¥价）；表单提供**递归缩进树编辑器**（任意深度：节点名 + 叶子价格/周期 + 添加子节点/删除）
- 新建订阅页：模板选择器变为**逐层下钻**（面包屑可回退）——点「基础版」→「包月」→ 自动填充价格/周期/提醒天数
- 内置徽标、系统模板只读等逻辑不变

### 验证结果
- tsc / eslint / build ✅
- API：豆包 3 档×3 周期树 ✅；三层嵌套树创建 ✅；叶子缺价格 400 ✅；深度超限 400 ✅；两层树正常 201 ✅；清理后 13 个系统模板 ✅
- 前端模块编译 200 ✅
