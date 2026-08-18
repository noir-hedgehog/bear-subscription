import { addWeeks, addMonths, addQuarters, addYears, format } from 'date-fns';
import { BillingCycle, Subscription } from '@/types';

/** 连续周期 = 自动续费周期（如 iOS「连续包月」） */
export const CONTINUOUS_CYCLES: BillingCycle[] = [
  'continuous_monthly',
  'continuous_quarterly',
  'continuous_yearly',
];

/** 全部可选周期（顺序即表单展示顺序） */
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

/** 单次周期（到期需手动续费） */
export const ONE_TIME_CYCLES: BillingCycle[] = BILLING_CYCLES.filter(
  (c) => !CONTINUOUS_CYCLES.includes(c),
);

export function isContinuousCycle(cycle: BillingCycle): boolean {
  return CONTINUOUS_CYCLES.includes(cycle);
}

/** 周期在表单里所属的分组 */
export function cycleGroup(cycle: BillingCycle): 'one_time' | 'continuous' {
  return isContinuousCycle(cycle) ? 'continuous' : 'one_time';
}

/** 周期 -> i18n key（zh/en 均在 subscriptions.cycles 下） */
export function cycleI18nKey(cycle: BillingCycle): string {
  return `subscriptions.cycles.${cycle}`;
}

/** 周期对应的月均成本系数（按 30 天折算） */
export function cycleToMonthlyFactor(cycle: BillingCycle): number {
  switch (cycle) {
    case 'weekly':
      return 30 / 7;
    case 'monthly':
    case 'continuous_monthly':
      return 1;
    case 'quarterly':
    case 'continuous_quarterly':
      return 1 / 3;
    case 'half_yearly':
      return 1 / 6;
    case 'yearly':
    case 'continuous_yearly':
      return 1 / 12;
    default:
      return 1;
  }
}

/** 周期对应的月数（用于日期推算） */
function cycleMonths(cycle: BillingCycle): number {
  switch (cycle) {
    case 'weekly':
      return 0; // 特殊处理
    case 'monthly':
    case 'continuous_monthly':
      return 1;
    case 'quarterly':
    case 'continuous_quarterly':
      return 3;
    case 'half_yearly':
      return 6;
    case 'yearly':
    case 'continuous_yearly':
      return 12;
    default:
      return 1;
  }
}

/** 在日期上推进一步周期 */
export function addCycle(date: Date, cycle: BillingCycle): Date {
  if (cycle === 'weekly') return addWeeks(date, 1);
  const months = cycleMonths(cycle);
  if (months % 12 === 0) return addYears(date, months / 12);
  if (months % 3 === 0) return addQuarters(date, months / 3);
  return addMonths(date, months);
}

/** 从开始日期推算本期结束日期（YYYY-MM-DD） */
export function calculateEndDate(start: string, cycle: BillingCycle): string {
  return format(addCycle(new Date(start), cycle), 'yyyy-MM-dd');
}

/**
 * 下次扣款/到期日期（YYYY-MM-DD）。
 * - 连续周期或 auto_renew：从 start_date 按周期推算到「今天之后」的下一次扣款日
 * - 单次且不自动续费：即 end_date（到期日，需手动续费）
 * - 开始日期在未来：返回开始日期（首次扣款）
 */
export function nextChargeDate(sub: Pick<Subscription, 'start_date' | 'end_date' | 'billing_cycle' | 'auto_renew' | 'status'>): string {
  if (sub.status !== 'active') return sub.end_date;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = new Date(sub.start_date + 'T00:00:00');

  if (sub.auto_renew || isContinuousCycle(sub.billing_cycle)) {
    if (start > today) return format(start, 'yyyy-MM-dd');
    let d = start;
    let guard = 0;
    while (d <= today && guard < 120) {
      d = addCycle(d, sub.billing_cycle);
      guard += 1;
    }
    return format(d, 'yyyy-MM-dd');
  }
  return sub.end_date;
}

/** 距某日还有几天（整数，向上取整；负数表示已过） */
export function daysUntil(dateStr: string): number {
  const target = new Date(dateStr + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - today.getTime()) / 86400000);
}

/** 将订阅价格折算为月均成本 */
export function toMonthlyCost(price: number, cycle: BillingCycle): number {
  return price * cycleToMonthlyFactor(cycle);
}

/** 将订阅价格折算为日均成本（按 30 天折算） */
export function toDailyCost(price: number, cycle: BillingCycle): number {
  return toMonthlyCost(price, cycle) / 30;
}

export interface UpcomingEvent {
  sub: Subscription;
  date: string; // YYYY-MM-DD
  days: number; // 距离天数
  type: 'charge' | 'expiry'; // charge=即将扣款（自动续费/连续周期），expiry=即将到期需续费
}

/**
 * 计算「即将扣款 / 即将到期」事件列表。
 * 只统计 active 且开启提醒的订阅；窗口为各自 reminder_days_before（或全局 maxDays 内）。
 * 按日期升序返回。
 */
export function getUpcomingEvents(
  subscriptions: Subscription[],
  maxDays = 30,
): UpcomingEvent[] {
  const events: UpcomingEvent[] = [];

  for (const sub of subscriptions) {
    // 旧数据可能没有 reminder_enabled 字段，按默认开启处理
    if (sub.status !== 'active' || sub.reminder_enabled === false) continue;

    const date = nextChargeDate(sub);
    const days = daysUntil(date);
    if (days < 0 || days > maxDays) continue;

    const isCharge = sub.auto_renew || isContinuousCycle(sub.billing_cycle);
    const windowDays = Math.max(0, sub.reminder_days_before ?? 3);
    if (days > windowDays) continue;

    events.push({ sub, date, days, type: isCharge ? 'charge' : 'expiry' });
  }

  return events.sort((a, b) => a.days - b.days || a.date.localeCompare(b.date));
}
