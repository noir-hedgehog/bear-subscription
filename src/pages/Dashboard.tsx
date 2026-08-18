import React, { useEffect } from 'react';
import { useSubscriptionStore } from '@/store/subscriptionStore';
import { Link } from 'react-router-dom';
import { PlusCircle, TrendingUp, CreditCard, Bell, BellOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ServiceLogo } from '@/components/ServiceLogo';
import { toMonthlyCost, getUpcomingEvents } from '@/lib/cycle';
import { useRenewalNotifications } from '@/hooks/useRenewalNotifications';
import { useSettingsStore } from '@/store/settingsStore';
import { cn } from '@/lib/utils';

export default function Dashboard() {
  const { subscriptions, fetchSubscriptions, isLoading } = useSubscriptionStore();
  const { t } = useTranslation();
  const { requestPermission } = useRenewalNotifications(subscriptions);
  const costDisplay = useSettingsStore((s) => s.costDisplay);
  const [notifAsked, setNotifAsked] = React.useState(
    () =>
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission !== 'default',
  );

  useEffect(() => {
    fetchSubscriptions();
  }, [fetchSubscriptions]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
      </div>
    );
  }

  const totalMonthlyCost = subscriptions.reduce(
    (acc, sub) => acc + toMonthlyCost(sub.price, sub.billing_cycle),
    0,
  );

  const isDaily = costDisplay === 'daily';
  const displayedCost = isDaily ? totalMonthlyCost / 30 : totalMonthlyCost;

  const activeCount = subscriptions.filter((s) => s.status === 'active').length;

  const upcoming = getUpcomingEvents(subscriptions, 30).slice(0, 5);
  const upcomingAny = getUpcomingEvents(subscriptions, 30);

  const handleEnableNotifications = async () => {
    const granted = await requestPermission();
    if (granted) setNotifAsked(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{t('dashboard.title')}</h1>
        <Link
          to="/subscriptions/new"
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-orange-600 hover:bg-orange-700"
        >
          <PlusCircle className="mr-2 h-4 w-4" />
          {t('dashboard.newSubscription')}
        </Link>
      </div>

      {/* 通知授权横幅 */}
      {!notifAsked && typeof window !== 'undefined' && 'Notification' in window && (
        <div className="flex items-center justify-between gap-4 bg-orange-50 border border-orange-200 rounded-lg px-4 py-3">
          <div className="flex items-center gap-3 text-sm text-orange-800">
            <Bell className="h-5 w-5 flex-shrink-0" />
            <span>{t('dashboard.notificationBanner')}</span>
          </div>
          <button
            onClick={handleEnableNotifications}
            className="flex-shrink-0 inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-md text-white bg-orange-600 hover:bg-orange-700"
          >
            {t('dashboard.enableNotifications')}
          </button>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-orange-100 rounded-md p-3">
                <CreditCard className="h-6 w-6 text-orange-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    {isDaily ? t('dashboard.totalDailyCost') : t('dashboard.totalMonthlyCost')}
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    ¥{displayedCost.toFixed(2)}
                    <span className="text-xs text-gray-400 ml-1">
                      {isDaily ? t('dashboard.perDay') : t('dashboard.perMonth')}
                    </span>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-green-100 rounded-md p-3">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">{t('dashboard.activeSubscriptions')}</dt>
                  <dd className="text-lg font-medium text-gray-900">{activeCount}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-red-100 rounded-md p-3">
                <Bell className="h-6 w-6 text-red-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">{t('dashboard.upcomingEvents')}</dt>
                  <dd className="text-lg font-medium text-gray-900">{upcomingAny.length}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Upcoming Charges & Renewals */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:px-6 flex justify-between items-center">
          <h3 className="text-lg leading-6 font-medium text-gray-900">{t('dashboard.upcomingRenewals')}</h3>
          <Link to="/subscriptions" className="text-sm text-orange-600 hover:text-orange-500">{t('dashboard.viewAll')}</Link>
        </div>
        <div className="border-t border-gray-200">
          <ul role="list" className="divide-y divide-gray-200">
            {upcoming.map((ev) => (
              <li key={ev.sub.id} className="px-4 py-4 sm:px-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <ServiceLogo className="h-10 w-10 rounded-full" src={ev.sub.service_logo} alt={ev.sub.service_name} fallbackText={ev.sub.service_name} />
                    <div className="ml-4">
                      <div className="text-sm font-medium text-orange-600">{ev.sub.service_name}</div>
                      <div className="text-sm text-gray-500">
                        {ev.type === 'charge'
                          ? t('dashboard.chargeOn', { date: new Date(ev.date).toLocaleDateString() })
                          : t('dashboard.renewOn', { date: new Date(ev.date).toLocaleDateString() })}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end">
                    <span
                      className={cn(
                        'px-2 inline-flex text-xs leading-5 font-semibold rounded-full',
                        ev.type === 'charge'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-amber-100 text-amber-700',
                      )}
                    >
                      {ev.type === 'charge' ? t('dashboard.charge') : t('dashboard.expiry')}
                      {' · '}
                      {ev.days === 0 ? t('dashboard.today') : t('dashboard.inDays', { count: ev.days })}
                    </span>
                    <span className="text-sm text-gray-900 font-bold mt-1">¥{ev.sub.price}</span>
                  </div>
                </div>
              </li>
            ))}
            {upcoming.length === 0 && (
              <div className="px-4 py-12 text-center text-gray-500">
                <BellOff className="w-10 h-10 mx-auto mb-3 text-gray-300" />
                {t('dashboard.noRenewals')}
              </div>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
