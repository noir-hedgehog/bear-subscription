export interface User {
  id: string;
  email: string;
  name: string;
  created_at?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

/**
 * 计费周期。
 * - 单次周期（到期需手动续费）：weekly / monthly / quarterly / half_yearly / yearly
 * - 连续周期（自动续费，如 iOS「连续包月」）：continuous_monthly / continuous_quarterly / continuous_yearly
 */
export type BillingCycle =
  | 'weekly'
  | 'monthly'
  | 'quarterly'
  | 'half_yearly'
  | 'yearly'
  | 'continuous_monthly'
  | 'continuous_quarterly'
  | 'continuous_yearly';

export interface Subscription {
  id: string;
  user_id: string;
  service_name: string;
  service_logo?: string;
  price: number;
  billing_cycle: BillingCycle;
  start_date: string; // Using string for JSON compatibility (YYYY-MM-DD)
  end_date: string;
  auto_renew: boolean;
  category: string;
  roi_score?: number;
  status: 'active' | 'expired' | 'cancelled';
  /** 是否开启续费/扣款提醒 */
  reminder_enabled: boolean;
  /** 提前多少天提醒（1-30） */
  reminder_days_before: number;
  created_at: string;
  updated_at: string;
}

/**
 * 模板选择树节点：通用树状结构，支持任意层级。
 * - 叶子节点（无 children 或 children 为空）：必须含 price + billing_cycle，是实际可选的方案
 * - 分组节点（children 非空）：仅用于组织，如 基础版 / 进阶版 / Max → 包月 / 包季 / 包年
 */
export interface TemplateNode {
  /** 节点名称，如 基础版 / 包月 */
  label: string;
  /** 叶子节点价格 */
  price?: number;
  /** 叶子节点计费周期 */
  billing_cycle?: BillingCycle;
  /** 叶子节点可选提醒天数 */
  reminder_days_before?: number;
  /** 子节点（分组时存在） */
  children?: TemplateNode[];
}

/** 订阅模板：用户自建或内置系统模板，新建订阅时可直接套用 */
export interface SubscriptionTemplate {
  id: string;
  user_id: string;
  service_name: string;
  service_logo?: string;
  price: number;
  billing_cycle: BillingCycle;
  category: string;
  auto_renew: boolean;
  reminder_days_before: number;
  /** 选择树（可选）：任意层级套餐结构，新建订阅时沿树选择到叶子方案 */
  options?: TemplateNode[];
  /** 内置系统模板（只读，所有用户可见） */
  is_system?: boolean;
  created_at: string;
  updated_at: string;
}

export interface Benefit {
  id: string;
  name: string;
  type: 'coupon' | 'service' | 'discount';
  value: number;
  unit: string;
  expiry_date: string;
  is_used: boolean;
  reminder_enabled: boolean;
}

export interface UsageStats {
  monthly_usage: number;
  total_usage: number;
  last_used: string;
  usage_trend: 'increasing' | 'decreasing' | 'stable';
}

export interface Deal {
  id: string;
  title: string;
  description: string;
  service_id: string;
  promo_code?: string;
  discount_amount: number;
  discount_type: 'percentage' | 'fixed';
  valid_from: string;
  valid_until: string;
  affiliate_link?: string;
  is_active: boolean;
  priority: number;
}
