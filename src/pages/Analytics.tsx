import React from 'react';
import { BarChart3 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function Analytics() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">{t('analytics.title')}</h1>
      <div className="bg-white p-12 rounded-lg border border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-500">
        <BarChart3 className="w-16 h-16 mb-4 text-gray-300" />
        <h3 className="text-lg font-medium text-gray-900">{t('analytics.noData')}</h3>
        <p>{t('analytics.noDataDesc')}</p>
      </div>
    </div>
  );
}
