import React from 'react';
import { useSubscriptionStore } from '@/store/subscriptionStore';
import { PlusCircle, Search, Bell } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ServiceLogo } from '@/components/ServiceLogo';
import { cycleI18nKey, nextChargeDate, daysUntil } from '@/lib/cycle';
import { cn } from '@/lib/utils';
import { CATEGORIES } from '@/constants/services';

export default function Subscriptions() {
  const { subscriptions, fetchSubscriptions, isLoading } = useSubscriptionStore();
  const { t } = useTranslation();
  const [categoryFilter, setCategoryFilter] = React.useState('all');

  React.useEffect(() => {
    fetchSubscriptions();
  }, [fetchSubscriptions]);

  const visible = React.useMemo(
    () =>
      categoryFilter === 'all'
        ? subscriptions
        : subscriptions.filter((s) => s.category === categoryFilter),
    [subscriptions, categoryFilter],
  );

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">{t('subscriptions.title')}</h1>
        <Link
          to="/subscriptions/new"
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-orange-600 hover:bg-orange-700"
        >
          <PlusCircle className="mr-2 h-4 w-4" />
          {t('subscriptions.addNew')}
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
            placeholder={t('subscriptions.searchPlaceholder')}
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="sm:w-48 py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
        >
          <option value="all">{t('subscriptions.allCategories')}</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {t(`subscriptions.categories.${c}`)}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <ul className="divide-y divide-gray-200">
          {visible.map((sub) => {
            const chargeDate = nextChargeDate(sub);
            const chargeDays = daysUntil(chargeDate);
            const isCharge = sub.auto_renew;
            return (
              <li key={sub.id}>
                <div className="px-4 py-4 flex items-center sm:px-6">
                  <div className="min-w-0 flex-1 sm:flex sm:items-center sm:justify-between">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <ServiceLogo className="h-12 w-12 rounded-full" src={sub.service_logo} alt={sub.service_name} fallbackText={sub.service_name} />
                      </div>
                      <div className="ml-4 truncate">
                        <div className="flex text-sm items-center gap-2">
                          <p className="font-medium text-orange-600 truncate">{sub.service_name}</p>
                          {sub.reminder_enabled !== false && sub.status === 'active' && (
                            <span
                              className={cn(
                                'inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-xs font-medium flex-shrink-0',
                                chargeDays <= 3
                                  ? 'bg-red-100 text-red-700'
                                  : 'bg-gray-100 text-gray-500',
                              )}
                            >
                              <Bell className="h-3 w-3" />
                              {isCharge
                                ? t('subscriptions.chargeBadge', { days: chargeDays })
                                : t('subscriptions.expiryBadge', { days: chargeDays })}
                            </span>
                          )}
                        </div>
                        <div className="mt-2 flex items-center text-sm text-gray-500 gap-1">
                          <p>
                            {isCharge
                              ? t('subscriptions.nextCharge', { date: new Date(chargeDate).toLocaleDateString() })
                              : t('subscriptions.nextBilling', { date: new Date(chargeDate).toLocaleDateString() })}
                          </p>
                          <span className="text-xs text-gray-400">· {t(cycleI18nKey(sub.billing_cycle))}</span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 flex-shrink-0 sm:mt-0 sm:ml-5">
                      <div className="flex items-baseline">
                        <p className="text-lg font-bold text-gray-900">¥{sub.price}</p>
                        <span className="text-xs text-gray-500 self-end ml-1">
                          /{t(cycleI18nKey(sub.billing_cycle))}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="ml-5 flex-shrink-0">
                    <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
              </li>
            );
          })}
          {visible.length === 0 && (
            <li className="px-4 py-12 text-center text-gray-500">
              {t('subscriptions.emptyFiltered')}
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
