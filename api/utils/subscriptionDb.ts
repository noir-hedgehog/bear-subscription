import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SUBSCRIPTIONS_FILE = path.join(__dirname, '../db/subscriptions.json');

export type BillingCycle =
  | 'weekly'
  | 'monthly'
  | 'quarterly'
  | 'half_yearly'
  | 'yearly'
  | 'continuous_monthly'
  | 'continuous_quarterly'
  | 'continuous_yearly';

export const BILLING_CYCLES: BillingCycle[] = [
  'weekly',
  'monthly',
  'quarterly',
  'half_yearly',
  'yearly',
  'continuous_monthly',
  'continuous_quarterly',
  'continuous_yearly',
];

/** 连续周期 = 自动续费周期（如 iOS 连续包月） */
export const CONTINUOUS_CYCLES: BillingCycle[] = [
  'continuous_monthly',
  'continuous_quarterly',
  'continuous_yearly',
];

export function isContinuousCycle(cycle: string): boolean {
  return CONTINUOUS_CYCLES.includes(cycle as BillingCycle);
}

export interface Subscription {
  id: string;
  user_id: string;
  service_name: string;
  service_logo?: string;
  price: number;
  billing_cycle: BillingCycle;
  start_date: string;
  end_date: string;
  auto_renew: boolean;
  category?: string;
  roi_score?: number;
  status: 'active' | 'expired' | 'cancelled';
  reminder_enabled: boolean;
  reminder_days_before: number;
  created_at: string;
  updated_at: string;
}

export type SubscriptionInput = Omit<
  Subscription,
  | 'id'
  | 'user_id'
  | 'created_at'
  | 'updated_at'
  | 'reminder_enabled'
  | 'reminder_days_before'
> & {
  reminder_enabled?: boolean;
  reminder_days_before?: number;
};

function ensureFile(): void {
  const dir = path.dirname(SUBSCRIPTIONS_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(SUBSCRIPTIONS_FILE)) {
    fs.writeFileSync(SUBSCRIPTIONS_FILE, '[]', 'utf-8');
  }
}

export function getSubscriptions(): Subscription[] {
  try {
    ensureFile();
    const data = fs.readFileSync(SUBSCRIPTIONS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.log('Error reading subscriptions file:', error);
    return [];
  }
}

export function saveSubscriptions(subscriptions: Subscription[]): void {
  ensureFile();
  fs.writeFileSync(SUBSCRIPTIONS_FILE, JSON.stringify(subscriptions, null, 2), 'utf-8');
}

export function getSubscriptionsByUser(userId: string): Subscription[] {
  return getSubscriptions().filter((sub) => sub.user_id === userId);
}

export function createSubscription(userId: string, input: SubscriptionInput): Subscription {
  const subscriptions = getSubscriptions();
  const now = new Date().toISOString();
  const subscription: Subscription = {
    ...input,
    id: uuidv4(),
    user_id: userId,
    roi_score: input.roi_score ?? 0,
    category: input.category ?? '',
    service_logo: input.service_logo ?? '',
    auto_renew: isContinuousCycle(input.billing_cycle) ? true : input.auto_renew,
    reminder_enabled: input.reminder_enabled ?? true,
    reminder_days_before: input.reminder_days_before ?? 3,
    created_at: now,
    updated_at: now,
  };
  subscriptions.push(subscription);
  saveSubscriptions(subscriptions);
  return subscription;
}

export function updateSubscription(
  userId: string,
  id: string,
  updates: Partial<SubscriptionInput>,
): Subscription | null {
  const subscriptions = getSubscriptions();
  const index = subscriptions.findIndex((sub) => sub.id === id && sub.user_id === userId);
  if (index === -1) return null;

  const next = { ...subscriptions[index], ...updates, updated_at: new Date().toISOString() };
  // 连续周期强制自动续费
  if (next.billing_cycle && isContinuousCycle(next.billing_cycle)) {
    next.auto_renew = true;
  }
  subscriptions[index] = next;
  saveSubscriptions(subscriptions);
  return subscriptions[index];
}

export function deleteSubscription(userId: string, id: string): boolean {
  const subscriptions = getSubscriptions();
  const filtered = subscriptions.filter((sub) => !(sub.id === id && sub.user_id === userId));
  if (filtered.length === subscriptions.length) return false;
  saveSubscriptions(filtered);
  return true;
}
