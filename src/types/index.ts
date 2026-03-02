export interface Subscription {
  id: string;
  user_id: string;
  service_name: string;
  service_logo?: string;
  price: number;
  billing_cycle: 'monthly' | 'quarterly' | 'yearly';
  start_date: string; // Using string for JSON compatibility
  end_date: string;
  auto_renew: boolean;
  category: string;
  benefits?: Benefit[];
  usage_stats?: UsageStats;
  roi_score?: number;
  status: 'active' | 'expired' | 'cancelled';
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
