import { useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Subscription } from '@/types';
import { getUpcomingEvents } from '@/lib/cycle';

const NOTIF_KEY = 'bearsub_notified';
const NOTIF_PERMISSION_KEY = 'bearsub_notif_permission_asked';

function readNotified(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(NOTIF_KEY) || '{}');
  } catch {
    return {};
  }
}

function writeNotified(map: Record<string, string>): void {
  localStorage.setItem(NOTIF_KEY, JSON.stringify(map));
}

function supportsNotifications(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

/**
 * 续费/扣款浏览器通知。
 * - 打开页面时若浏览器支持且已授权，会检查「今天/明天即将扣款或到期」的订阅并推送一次通知
 * - 以 (subscriptionId + 日期) 为键去重，同一订阅同一天只提醒一次（存 localStorage）
 * - 未授权时可通过 return 的 requestPermission() 触发授权请求
 */
export function useRenewalNotifications(subscriptions: Subscription[]) {
  const { t } = useTranslation();

  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (!supportsNotifications()) return false;
    if (Notification.permission === 'granted') return true;
    if (Notification.permission === 'denied') return false;

    localStorage.setItem(NOTIF_PERMISSION_KEY, 'true');
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }, []);

  useEffect(() => {
    if (!supportsNotifications()) return;
    if (Notification.permission !== 'granted') return;
    // 未主动请求过授权就不打扰（避免重复弹窗）
    if (!localStorage.getItem(NOTIF_PERMISSION_KEY)) return;

    const events = getUpcomingEvents(subscriptions, 30).filter((e) => e.days <= 1);
    if (events.length === 0) return;

    const notified = readNotified();
    let changed = false;

    for (const ev of events) {
      const key = `${ev.sub.id}:${ev.date}`;
      if (notified[key]) continue;

      const isCharge = ev.type === 'charge';
      const title = isCharge
        ? t('notifications.chargeTitle', { service: ev.sub.service_name })
        : t('notifications.expiryTitle', { service: ev.sub.service_name });
      const body =
        ev.days === 0
          ? t('notifications.todayBody', { price: ev.sub.price, date: new Date(ev.date).toLocaleDateString() })
          : t('notifications.tomorrowBody', { price: ev.sub.price, date: new Date(ev.date).toLocaleDateString() });

      try {
        new Notification(title, { body });
        notified[key] = ev.date;
        changed = true;
      } catch {
        // 部分浏览器要求 Service Worker 才能使用 Notification，忽略
      }
    }

    if (changed) writeNotified(notified);
  }, [subscriptions, t]);

  return { requestPermission };
}
