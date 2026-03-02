## 1. 架构设计

```mermaid
graph TD
    A[用户浏览器] --> B[Next.js前端应用]
    B --> C[Supabase SDK]
    C --> D[Supabase认证服务]
    C --> E[Supabase数据库]
    C --> F[Supabase存储服务]
    B --> G[外部API服务]
    G --> H[优惠信息服务]
    G --> I[返利追踪服务]

    subgraph "前端层"
        B
    end

    subgraph "服务层 (Supabase提供)"
        D
        E
        F
    end

    subgraph "外部服务"
        H
        I
    end
```

## 2. 技术描述

- **前端**: Next.js@14 + React@18 + TypeScript + Tailwind CSS
- **初始化工具**: create-next-app
- **UI组件库**: shadcn/ui + Radix UI
- **图表库**: Recharts (用于费用统计图表)
- **状态管理**: Zustand (轻量级状态管理)
- **后端**: Supabase (PostgreSQL数据库、认证、实时订阅)
- **部署**: Vercel (推荐，与Next.js完美集成)

## 3. 路由定义

| 路由 | 用途 |
|-------|---------|
| / | 首页，显示订阅概览和费用统计 |
| /subscriptions | 订阅管理页，管理所有订阅服务 |
| /subscriptions/new | 新建订阅页面 |
| /subscriptions/[id] | 编辑订阅页面 |
| /deals | 优惠中心页，浏览和领取优惠券 |
| /referral | 返利中心页，管理推广和返利 |
| /profile | 个人中心页，用户信息和设置 |
| /auth/login | 登录页面 |
| /auth/register | 注册页面 |
| /auth/forgot-password | 忘记密码页面 |

## 4. 数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
    USERS ||--o{ SUBSCRIPTIONS : owns
    USERS ||--o{ DEALS_CLAIMED : claims
    USERS ||--o{ REFERRALS : generates
    SUBSCRIPTIONS ||--o{ RENEWAL_REMINDERS : has
    DEALS ||--o{ DEALS_CLAIMED : has

    USERS {
        uuid id PK
        string email
        string password_hash
        string name
        string avatar_url
        string plan
        timestamp created_at
        timestamp updated_at
    }
    
    SUBSCRIPTIONS {
        uuid id PK
        uuid user_id FK
        string service_name
        string service_logo
        decimal monthly_cost
        string billing_cycle
        date next_billing_date
        boolean auto_renew
        string status
        string category
        timestamp created_at
        timestamp updated_at
    }
    
    RENEWAL_REMINDERS {
        uuid id PK
        uuid subscription_id FK
        uuid user_id FK
        integer days_before
        boolean is_active
        timestamp reminder_sent_at
        timestamp created_at
    }
    
    DEALS {
        uuid id PK
        string service_name
        string deal_title
        string deal_description
        string promo_code
        decimal discount_amount
        string discount_type
        date valid_from
        date valid_until
        boolean is_active
        timestamp created_at
    }
    
    DEALS_CLAIMED {
        uuid id PK
        uuid user_id FK
        uuid deal_id FK
        timestamp claimed_at
        boolean is_used
    }
    
    REFERRALS {
        uuid id PK
        uuid referrer_id FK
        string referral_code
        string referral_link
        decimal commission_rate
        integer total_referrals
        decimal total_commission
        timestamp created_at
    }
    
    REFERRAL_TRANSACTIONS {
        uuid id PK
        uuid referral_id FK
        uuid referred_user_id FK
        decimal commission_amount
        string status
        timestamp created_at
    }
```

### 4.2 数据定义语言

用户表 (users)
```sql
-- 创建用户表
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    avatar_url TEXT,
    plan VARCHAR(20) DEFAULT 'free' CHECK (plan IN ('free', 'premium')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建更新时间触发器
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

订阅表 (subscriptions)
```sql
-- 创建订阅表
CREATE TABLE subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    service_name VARCHAR(100) NOT NULL,
    service_logo TEXT,
    monthly_cost DECIMAL(10,2) NOT NULL,
    billing_cycle VARCHAR(20) NOT NULL CHECK (billing_cycle IN ('monthly', 'quarterly', 'yearly')),
    next_billing_date DATE NOT NULL,
    auto_renew BOOLEAN DEFAULT true,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'expired')),
    category VARCHAR(50),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX idx_subscriptions_next_billing ON subscriptions(next_billing_date);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);

-- 设置权限
GRANT ALL PRIVILEGES ON subscriptions TO authenticated;
GRANT SELECT ON subscriptions TO anon;
```

续费提醒表 (renewal_reminders)
```sql
-- 创建续费提醒表
CREATE TABLE renewal_reminders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subscription_id UUID NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    days_before INTEGER NOT NULL DEFAULT 7,
    is_active BOOLEAN DEFAULT true,
    reminder_sent_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_reminders_user_id ON renewal_reminders(user_id);
CREATE INDEX idx_reminders_subscription_id ON renewal_reminders(subscription_id);
CREATE INDEX idx_reminders_active ON renewal_reminders(is_active);
```

优惠表 (deals)
```sql
-- 创建优惠表
CREATE TABLE deals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    service_name VARCHAR(100) NOT NULL,
    deal_title VARCHAR(200) NOT NULL,
    deal_description TEXT,
    promo_code VARCHAR(50),
    discount_amount DECIMAL(10,2),
    discount_type VARCHAR(20) CHECK (discount_type IN ('percentage', 'fixed')),
    valid_from DATE NOT NULL,
    valid_until DATE NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_deals_service_name ON deals(service_name);
CREATE INDEX idx_deals_active ON deals(is_active);
CREATE INDEX idx_deals_valid_period ON deals(valid_from, valid_until);
```

## 5. Supabase配置

### 5.1 RLS (Row Level Security) 策略

订阅表策略
```sql
-- 启用RLS
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

-- 用户只能查看自己的订阅
CREATE POLICY "Users can view own subscriptions" ON subscriptions
    FOR SELECT USING (auth.uid() = user_id);

-- 用户只能插入自己的订阅
CREATE POLICY "Users can insert own subscriptions" ON subscriptions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 用户只能更新自己的订阅
CREATE POLICY "Users can update own subscriptions" ON subscriptions
    FOR UPDATE USING (auth.uid() = user_id);

-- 用户只能删除自己的订阅
CREATE POLICY "Users can delete own subscriptions" ON subscriptions
    FOR DELETE USING (auth.uid() = user_id);
```

### 5.2 函数和触发器

自动创建续费提醒函数
```sql
-- 创建自动续费提醒函数
CREATE OR REPLACE FUNCTION create_renewal_reminder()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO renewal_reminders (subscription_id, user_id, days_before)
    VALUES (NEW.id, NEW.user_id, 7);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 创建触发器
CREATE TRIGGER trigger_create_renewal_reminder
    AFTER INSERT ON subscriptions
    FOR EACH ROW
    EXECUTE FUNCTION create_renewal_reminder();
```

## 6. API接口定义

### 6.1 订阅管理API

获取用户订阅列表
```
GET /api/subscriptions
```

响应格式：
```json
{
  "data": [
    {
      "id": "uuid",
      "service_name": "Netflix",
      "monthly_cost": 15.99,
      "next_billing_date": "2024-03-15",
      "status": "active",
      "category": "娱乐"
    }
  ],
  "total": 10,
  "monthly_total": 156.50
}
```

创建订阅
```
POST /api/subscriptions
```

请求体：
```json
{
  "service_name": "Spotify",
  "monthly_cost": 9.99,
  "billing_cycle": "monthly",
  "next_billing_date": "2024-03-20",
  "category": "音乐",
  "auto_renew": true
}
```

### 6.2 优惠相关API

获取优惠列表
```
GET /api/deals?category=娱乐&page=1&limit=10
```

领取优惠券
```
POST /api/deals/claim
```

请求体：
```json
{
  "deal_id": "uuid"
}
```

### 6.3 返利相关API

生成推广链接
```
POST /api/referral/generate
```

响应：
```json
{
  "referral_code": "ABC123",
  "referral_link": "https://app.com/ref/ABC123",
  "commission_rate": 0.05
}
```

获取返利记录
```
GET /api/referral/earnings
```

申请提现
```
POST /api/referral/withdraw
```

请求体：
```json
{
  "amount": 100.00,
  "payment_method": "paypal"
}
```