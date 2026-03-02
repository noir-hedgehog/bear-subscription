import React, { useEffect } from 'react';
import { useSubscriptionStore } from '@/store/subscriptionStore';
import { Link } from 'react-router-dom';
import { PlusCircle, TrendingUp, CreditCard } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ServiceLogo } from '@/components/ServiceLogo';

export default function Dashboard() {
  const { subscriptions, fetchSubscriptions, isLoading } = useSubscriptionStore();
  const { t } = useTranslation();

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

  const totalMonthlyCost = subscriptions.reduce((acc, sub) => {
    if (sub.billing_cycle === 'monthly') return acc + sub.price;
    if (sub.billing_cycle === 'yearly') return acc + sub.price / 12;
    return acc;
  }, 0);

  const upcomingRenewals = subscriptions
    .filter(sub => new Date(sub.end_date) > new Date())
    .sort((a, b) => new Date(a.end_date).getTime() - new Date(b.end_date).getTime())
    .slice(0, 3);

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
                  <dt className="text-sm font-medium text-gray-500 truncate">{t('dashboard.totalMonthlyCost')}</dt>
                  <dd className="text-lg font-medium text-gray-900">¥{totalMonthlyCost.toFixed(2)}</dd>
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
                  <dd className="text-lg font-medium text-gray-900">{subscriptions.length}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Upcoming Renewals */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:px-6 flex justify-between items-center">
          <h3 className="text-lg leading-6 font-medium text-gray-900">{t('dashboard.upcomingRenewals')}</h3>
          <Link to="/subscriptions" className="text-sm text-orange-600 hover:text-orange-500">{t('dashboard.viewAll')}</Link>
        </div>
        <div className="border-t border-gray-200">
          <ul role="list" className="divide-y divide-gray-200">
            {upcomingRenewals.map((sub) => (
              <li key={sub.id} className="px-4 py-4 sm:px-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <ServiceLogo className="h-10 w-10 rounded-full" src={sub.service_logo} alt={sub.service_name} fallbackText={sub.service_name} />
                    <div className="ml-4">
                      <div className="text-sm font-medium text-orange-600">{sub.service_name}</div>
                      <div className="text-sm text-gray-500">
                        {t('dashboard.renewOn', { date: new Date(sub.end_date).toLocaleDateString() })}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                      {t('dashboard.active')}
                    </span>
                    <span className="text-sm text-gray-900 font-bold mt-1">¥{sub.price}</span>
                  </div>
                </div>
              </li>
            ))}
            {upcomingRenewals.length === 0 && (
              <div className="px-4 py-12 text-center text-gray-500">
                {t('dashboard.noRenewals')}
              </div>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
