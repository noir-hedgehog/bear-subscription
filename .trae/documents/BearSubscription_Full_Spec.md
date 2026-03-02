# BearSubscription / 小熊订阅 - 项目完整规格说明书

本文档整合了产品需求与技术架构设计，作为项目开发的唯一真理来源。

---

# 第一部分：产品需求文档 (PRD)

## 1. 产品概述
小熊订阅是一款智能订阅管理应用，帮助用户轻松管理各类会员服务。通过AI技术实现智能导入、价值分析和个性化推荐，让每一分钱都花得明明白白。

- 解决用户订阅服务多、管理混乱的问题
- 通过AI技术降低记录成本，提供智能决策支持
- 目标用户：数字生活活跃的年轻用户、精打细算的消费者

## 2. 核心功能

### 2.1 用户角色
| 角色 | 注册方式 | 核心权限 |
|------|----------|----------|
| 普通用户 | 手机号/邮箱注册 | 基础订阅管理、AI导入、价值分析 |
| 高级用户 | 付费升级 | 高级AI推荐、深度数据分析、专属客服 |
| 管理员 | 后台创建 | 管理优惠库、替代服务库、推荐策略、查看数据报表 |

### 2.2 功能模块
小熊订阅包含以下核心页面：
1. **首页**：订阅概览、AI助手入口、到期提醒
2. **AI导入页**：截图识别、UID导入、手动添加
3. **订阅详情页**：服务信息、权益记录、价值分析
4. **智能推荐页**：续费优惠、替代方案、羊毛活动
5. **数据中心页**：费用统计、ROI分析、使用趋势
6. **权益提醒页**：待使用权益、即将过期提醒
7. **个人中心页**：账号设置、会员升级、帮助反馈
8. **管理后台**：优惠管理、服务库管理、数据看板

### 2.3 页面详情
| 页面名称 | 模块名称 | 功能描述 |
|-----------|-------------|---------------------|
| 首页 | 订阅概览 | 展示所有订阅服务卡片，显示到期时间、月费用、服务状态 |
| 首页 | AI助手 | 提供快速导入入口，支持截图识别和UID导入 |
| 首页 | 到期提醒 | 按时间排序展示即将到期的订阅服务 |
| AI导入页 | 截图识别 | 上传截图自动识别服务名称、价格、周期、到期日 |
| AI导入页 | UID导入 | 输入UID获取公开会员信息，自动创建订阅记录 |
| AI导入页 | 手动添加 | 传统表单方式添加订阅信息 |
| 订阅详情页 | 基本信息 | 显示服务名称、费用、周期、到期时间、自动续费状态 |
| 订阅详情页 | 权益记录 | 记录具体权益使用情况，如观看时长、下载次数等 |
| 订阅详情页 | 价值分析 | 计算ROI，显示回本率和使用建议 |
| 智能推荐页 | 续费优惠 | AI推荐当前可用的续费优惠活动 |
| 智能推荐页 | 替代方案 | 推荐功能相似但性价比更高的替代服务 |
| 智能推荐页 | 羊毛活动 | 展示相关的免费试用、折扣活动 |
| 数据中心页 | 费用统计 | 月度/年度费用趋势图表 |
| 数据中心页 | ROI分析 | 各订阅服务的投入产出比分析 |
| 数据中心页 | 使用趋势 | 权益使用频率和习惯分析 |
| 权益提醒页 | 待使用权益 | 展示未使用的会员权益，如B币券、运费券等 |
| 权益提醒页 | 即将过期 | 提醒即将过期的权益和优惠券 |
| 个人中心页 | 账号设置 | 修改个人信息、通知偏好设置 |
| 个人中心页 | 会员升级 | 展示高级会员权益，提供升级入口 |

### 2.4 管理后台功能 (Admin Dashboard)
为支撑智能推荐功能，管理后台需包含以下模块：
1. **优惠/羊毛管理 (Deals Management)**
   - 录入和编辑各类订阅服务的优惠信息（标题、描述、优惠码、链接、有效期）。
   - 设置优惠的优先级和适用人群标签。
2. **服务库与替代品管理 (Service Library & Alternatives)**
   - 维护标准服务库（如 Netflix, Spotify, Bilibili），包含图标、标准价格。
   - 配置服务之间的替代关系（如 Spotify <-> Apple Music），作为 AI 推荐的基础知识库。
3. **推荐策略配置**
   - 人工干预推荐权重（如置顶某些高返利活动）。
   - 黑名单管理（屏蔽某些低质量服务）。
4. **数据看板**
   - 查看全站用户订阅分布、推荐点击率、转化率。

## 3. 核心流程

### 普通用户流程
用户首次使用应用时，可以通过AI助手快速导入现有订阅。系统会分析截图或UID信息，自动创建订阅记录。日常使用中，用户可以在首页查看所有订阅状态，收到权益使用提醒。当订阅即将到期时，AI会推荐最优的续费方案。

### 高级用户流程
高级用户除了基础功能外，还能享受深度数据分析和个性化推荐。系统会根据用户的使用习惯和消费偏好，提供更加精准的替代方案推荐和羊毛活动信息。

### 管理员流程
管理员登录后台，定期更新热门服务的优惠信息，审核用户反馈的错误服务信息。通过数据看板观察哪些推荐最受欢迎，调整推荐策略。

```mermaid
graph TD
    A[启动应用] --> B[首页]
    B --> C{是否需要导入}
    C -->|是| D[AI导入页]
    C -->|否| E[浏览订阅]
    D --> F[截图识别/UID导入]
    F --> G[确认信息]
    G --> E
    E --> H{查看详情}
    H --> I[订阅详情页]
    I --> J[价值分析]
    J --> K[智能推荐]
    K --> L[续费/取消]
    E --> M[权益提醒]
    M --> N[使用权益]
    E --> O[数据中心]
    O --> P[费用分析]
    
    subgraph "管理后台"
        Admin[管理员] --> DealMgr[优惠管理]
        Admin --> SvcMgr[服务库管理]
        Admin --> Dashboard[数据看板]
        DealMgr --> K
        SvcMgr --> K
    end
```

## 4. 用户界面设计

### 4.1 设计风格
- **主色调**：温暖的橙色（#FF6B35）搭配深灰色（#2C3E50）
- **辅助色**：浅灰色（#ECF0F1）、白色（#FFFFFF）
- **按钮风格**：圆润的矩形按钮，带有轻微阴影效果
- **字体**：系统默认字体，标题18-20px，正文14-16px
- **布局风格**：卡片式布局，顶部导航栏，底部标签栏
- **图标风格**：圆润的线性图标，符合小熊的可爱形象

### 4.2 页面设计概述
| 页面名称 | 模块名称 | UI元素 |
|-----------|-------------|-------------|
| 首页 | 订阅卡片 | 圆角卡片设计，显示服务logo、名称、到期倒计时 |
| 首页 | AI助手 | 悬浮按钮，点击展开导入选项 |
| AI导入页 | 截图区域 | 拖拽上传区域，支持多图上传 |
| AI导入页 | 识别结果 | 表格形式展示识别到的订阅信息 |
| 订阅详情页 | 信息面板 | 分组展示基本信息、权益记录、价值分析 |
| 数据中心页 | 图表区域 | 折线图展示费用趋势，饼图展示订阅分布 |
| 权益提醒页 | 权益卡片 | 分类展示不同类型的权益，带过期倒计时 |
| 管理后台 | 表格列表 | 紧凑型数据表格，支持筛选、排序、批量操作 |

### 4.3 响应式设计
采用桌面优先设计，适配平板和手机端。桌面端采用左右分栏布局，移动端采用单栏布局。触摸交互优化，支持手势操作。管理后台主要适配桌面端。

---

# 第二部分：技术架构文档 (Technical Architecture)

## 1. 架构设计

```mermaid
graph TD
    A[用户浏览器] --> B[React前端应用]
    B --> C[Supabase SDK]
    C --> D[Supabase服务]
    B --> E[AI服务集成]
    E --> F[OpenAI/Gemini API]
    E --> G[OCR服务]
    
    subgraph "前端层"
        B
        AdminUI[管理后台UI]
    end
    
    subgraph "服务层"
        D
        F
        G
    end
    
    subgraph "数据层"
        H[(Supabase数据库)]
        I[对象存储]
    end
    
    D --> H
    D --> I
    AdminUI --> C
```

## 2. 技术描述

- **前端**：React@18 + TypeScript + TailwindCSS@3 + Vite
- **初始化工具**：vite-init
- **后端**：Supabase (BaaS)
- **AI服务**：OpenAI API / Gemini API
- **OCR服务**：Tesseract.js + 云端OCR API
- **状态管理**：React Context + Zustand
- **UI组件库**：Ant Design + 自定义组件 (前台)，Ant Design Pro / Shadcn Admin (后台)
- **图表库**：Chart.js / Recharts

## 3. 路由定义

| 路由 | 用途 |
|-------|---------|
| / | 首页，订阅概览和AI助手入口 |
| /ai-import | AI导入页面，支持截图识别和UID导入 |
| /subscription/:id | 订阅详情页面，显示服务信息和价值分析 |
| /recommendations | 智能推荐页面，展示续费优惠和替代方案 |
| /analytics | 数据中心页面，费用统计和ROI分析 |
| /reminders | 权益提醒页面，待使用和即将过期的权益 |
| /profile | 个人中心页面，账号设置和会员升级 |
| /login | 登录页面 |
| /register | 注册页面 |
| **管理后台路由** | |
| /admin/dashboard | 管理员仪表盘 |
| /admin/deals | 优惠信息管理 |
| /admin/services | 标准服务库管理 |
| /admin/users | 用户管理 |

## 4. API定义

### 4.1 核心API

#### 订阅管理相关
```
GET /api/subscriptions
POST /api/subscriptions
PUT /api/subscriptions/:id
DELETE /api/subscriptions/:id
```

#### AI导入相关
```
POST /api/ai/import-screenshot
POST /api/ai/import-uid
```

#### 智能推荐相关
```
GET /api/recommendations/:userId
GET /api/deals/:subscriptionId
```

#### 管理后台相关
```
POST /api/admin/deals
PUT /api/admin/deals/:id
GET /api/admin/services
POST /api/admin/services
```

### 4.2 数据模型定义 (TypeScript)

**优惠信息 (Deal)**
```typescript
interface Deal {
  id: string;
  title: string;
  description: string;
  service_id: string; // 关联标准服务库
  promo_code?: string;
  discount_amount: number;
  discount_type: 'percentage' | 'fixed';
  valid_from: Date;
  valid_until: Date;
  affiliate_link?: string;
  is_active: boolean;
  priority: number;
}
```

## 5. 数据库设计 (Supabase/PostgreSQL)

### 5.1 数据库表结构 ER图

```mermaid
erDiagram
    USERS ||--o{ SUBSCRIPTIONS : has
    USERS ||--o{ BENEFIT_REMINDERS : receives
    SUBSCRIPTIONS ||--o{ BENEFIT_REMINDERS : triggers
    SUBSCRIPTIONS ||--o{ USAGE_LOGS : tracks
    USERS ||--o{ AI_RECOMMENDATIONS : receives
    SERVICE_LIBRARY ||--o{ DEALS : has
    SERVICE_LIBRARY ||--o{ SERVICE_ALTERNATIVES : source
    SERVICE_LIBRARY ||--o{ SERVICE_ALTERNATIVES : target
    
    USERS {
        uuid id PK
        string role "user | admin"
        string email UK
        ...
    }
    
    SERVICE_LIBRARY {
        uuid id PK
        string name
        string logo_url
        string category
        decimal standard_price
    }
    
    DEALS {
        uuid id PK
        uuid service_id FK
        string title
        string affiliate_link
        boolean is_active
        integer priority
        ...
    }
    
    SERVICE_ALTERNATIVES {
        uuid source_service_id FK
        uuid target_service_id FK
        float similarity_score
    }
```

### 5.2 SQL 定义

**用户表 (users) - 更新**
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE,
    role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    phone VARCHAR(20),
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    avatar_url TEXT,
    is_premium BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**标准服务库 (service_library)**
```sql
CREATE TABLE service_library (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    logo_url TEXT,
    category VARCHAR(50),
    standard_price DECIMAL(10,2),
    website_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**优惠表 (deals)**
```sql
CREATE TABLE deals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    service_id UUID REFERENCES service_library(id),
    title VARCHAR(200) NOT NULL,
    description TEXT,
    promo_code VARCHAR(50),
    discount_amount DECIMAL(10,2),
    discount_type VARCHAR(20) CHECK (discount_type IN ('percentage', 'fixed')),
    valid_from DATE NOT NULL,
    valid_until DATE NOT NULL,
    affiliate_link TEXT,
    is_active BOOLEAN DEFAULT true,
    priority INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_deals_service_id ON deals(service_id);
CREATE INDEX idx_deals_active ON deals(is_active);
```

**替代服务关系表 (service_alternatives)**
```sql
CREATE TABLE service_alternatives (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_service_id UUID REFERENCES service_library(id),
    target_service_id UUID REFERENCES service_library(id),
    similarity_score DECIMAL(3,2),
    recommendation_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 5.3 Supabase访问权限

```sql
-- 管理员权限
CREATE POLICY "管理员可管理所有数据" ON deals
    FOR ALL USING (auth.uid() IN (SELECT id FROM users WHERE role = 'admin'));

-- 普通用户只读权限
CREATE POLICY "用户可查看生效优惠" ON deals
    FOR SELECT USING (is_active = true AND valid_until >= CURRENT_DATE);
```

## 6. AI服务集成

### 6.1 OCR截图识别
使用OpenAI GPT-4 Vision API或Google Cloud Vision API处理截图：
- 提取服务名称、价格、到期日期
- 识别优惠信息和权益内容
- 返回结构化数据

### 6.2 智能推荐算法
基于用户历史数据和服务特征：
- 协同过滤推荐相似用户的优质选择
- 内容推荐基于服务特征匹配
- 价格敏感度分析推荐最优时机

### 6.3 ROI价值分析
计算维度包括：
- 使用频率和时长
- 权益实际使用价值
- 市场价格对比
- 用户满意度评分
