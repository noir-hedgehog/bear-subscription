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
```

## 2. 技术描述

- **前端**：React@18 + TypeScript + TailwindCSS@3 + Vite
- **初始化工具**：vite-init
- **后端**：Supabase (BaaS)
- **AI服务**：OpenAI API / Gemini API
- **OCR服务**：Tesseract.js + 云端OCR API
- **状态管理**：React Context + Zustand
- **UI组件库**：Ant Design + 自定义组件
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

#### 数据分析相关
```
GET /api/analytics/roi/:userId
GET /api/analytics/usage/:subscriptionId
```

### 4.2 数据模型定义

**订阅服务 (subscriptions)**
```typescript
interface Subscription {
  id: string;
  user_id: string;
  service_name: string;
  service_logo?: string;
  price: number;
  billing_cycle: 'monthly' | 'quarterly' | 'yearly';
  start_date: Date;
  end_date: Date;
  auto_renew: boolean;
  category: string;
  benefits: Benefit[];
  usage_stats: UsageStats;
  roi_score: number;
  status: 'active' | 'expired' | 'cancelled';
  created_at: Date;
  updated_at: Date;
}

interface Benefit {
  id: string;
  name: string;
  type: 'coupon' | 'service' | 'discount';
  value: number;
  unit: string;
  expiry_date: Date;
  is_used: boolean;
  reminder_enabled: boolean;
}

interface UsageStats {
  monthly_usage: number;
  total_usage: number;
  last_used: Date;
  usage_trend: 'increasing' | 'decreasing' | 'stable';
}
```

**用户权益提醒 (benefit_reminders)**
```typescript
interface BenefitReminder {
  id: string;
  user_id: string;
  subscription_id: string;
  benefit_name: string;
  expiry_date: Date;
  reminder_type: 'expiring' | 'unused';
  notification_sent: boolean;
  created_at: Date;
}
```

**AI推荐记录 (ai_recommendations)**
```typescript
interface AIRecommendation {
  id: string;
  user_id: string;
  type: 'renewal' | 'alternative' | 'deal';
  title: string;
  description: string;
  savings_amount: number;
  confidence_score: number;
  action_url?: string;
  is_applied: boolean;
  created_at: Date;
}
```

## 5. 数据模型定义

### 5.1 数据库表结构

```mermaid
erDiagram
    USERS ||--o{ SUBSCRIPTIONS : has
    USERS ||--o{ BENEFIT_REMINDERS : receives
    SUBSCRIPTIONS ||--o{ BENEFIT_REMINDERS : triggers
    SUBSCRIPTIONS ||--o{ USAGE_LOGS : tracks
    USERS ||--o{ AI_RECOMMENDATIONS : receives
    
    USERS {
        uuid id PK
        string email UK
        string phone
        string password_hash
        string name
        string avatar_url
        boolean is_premium
        timestamp created_at
        timestamp updated_at
    }
    
    SUBSCRIPTIONS {
        uuid id PK
        uuid user_id FK
        string service_name
        string service_logo
        decimal price
        string billing_cycle
        date start_date
        date end_date
        boolean auto_renew
        string category
        decimal roi_score
        string status
        timestamp created_at
        timestamp updated_at
    }
    
    BENEFITS {
        uuid id PK
        uuid subscription_id FK
        string name
        string type
        decimal value
        string unit
        date expiry_date
        boolean is_used
        boolean reminder_enabled
    }
    
    USAGE_LOGS {
        uuid id PK
        uuid subscription_id FK
        decimal usage_amount
        string usage_type
        date usage_date
        json metadata
    }
    
    AI_RECOMMENDATIONS {
        uuid id PK
        uuid user_id FK
        string type
        string title
        text description
        decimal savings_amount
        decimal confidence_score
        string action_url
        boolean is_applied
        timestamp created_at
    }
```

### 5.2 数据定义语言

**用户表 (users)**
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE,
    phone VARCHAR(20),
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    avatar_url TEXT,
    is_premium BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_premium ON users(is_premium);
```

**订阅服务表 (subscriptions)**
```sql
CREATE TABLE subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    service_name VARCHAR(100) NOT NULL,
    service_logo TEXT,
    price DECIMAL(10,2) NOT NULL,
    billing_cycle VARCHAR(20) CHECK (billing_cycle IN ('monthly', 'quarterly', 'yearly')),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    auto_renew BOOLEAN DEFAULT true,
    category VARCHAR(50),
    roi_score DECIMAL(5,2) DEFAULT 0,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'expired', 'cancelled')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX idx_subscriptions_end_date ON subscriptions(end_date);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);
```

**权益表 (benefits)**
```sql
CREATE TABLE benefits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subscription_id UUID REFERENCES subscriptions(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(20) CHECK (type IN ('coupon', 'service', 'discount')),
    value DECIMAL(10,2),
    unit VARCHAR(20),
    expiry_date DATE NOT NULL,
    is_used BOOLEAN DEFAULT false,
    reminder_enabled BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_benefits_subscription_id ON benefits(subscription_id);
CREATE INDEX idx_benefits_expiry_date ON benefits(expiry_date);
CREATE INDEX idx_benefits_is_used ON benefits(is_used);
```

**AI推荐表 (ai_recommendations)**
```sql
CREATE TABLE ai_recommendations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(20) CHECK (type IN ('renewal', 'alternative', 'deal')),
    title VARCHAR(200) NOT NULL,
    description TEXT,
    savings_amount DECIMAL(10,2) DEFAULT 0,
    confidence_score DECIMAL(3,2) CHECK (confidence_score >= 0 AND confidence_score <= 1),
    action_url TEXT,
    is_applied BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_ai_recommendations_user_id ON ai_recommendations(user_id);
CREATE INDEX idx_ai_recommendations_type ON ai_recommendations(type);
CREATE INDEX idx_ai_recommendations_created_at ON ai_recommendations(created_at DESC);
```

### 5.3 Supabase访问权限

```sql
-- 基本访问权限
GRANT SELECT ON users TO anon;
GRANT SELECT ON subscriptions TO anon;
GRANT SELECT ON benefits TO anon;
GRANT SELECT ON ai_recommendations TO anon;

-- 认证用户权限
GRANT ALL PRIVILEGES ON users TO authenticated;
GRANT ALL PRIVILEGES ON subscriptions TO authenticated;
GRANT ALL PRIVILEGES ON benefits TO authenticated;
GRANT ALL PRIVILEGES ON ai_recommendations TO authenticated;

-- RLS策略示例
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "用户只能查看自己的订阅" ON subscriptions
    FOR ALL USING (auth.uid() = user_id);

ALTER TABLE benefits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "用户只能查看自己的权益" ON benefits
    FOR ALL USING (auth.uid() IN (SELECT user_id FROM subscriptions WHERE id = subscription_id));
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