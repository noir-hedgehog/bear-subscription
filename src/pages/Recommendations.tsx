import React from 'react';
import { Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function Recommendations() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      <div className="bg-orange-50 border border-orange-200 rounded-lg p-6">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-orange-100 rounded-full">
            <Sparkles className="w-8 h-8 text-orange-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">{t('recommendations.title')}</h2>
            <p className="text-gray-600">{t('recommendations.subtitle')}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{t('recommendations.switchToAnnual')}</h3>
              <p className="text-sm text-gray-500 mt-1">Netflix</p>
            </div>
            <span className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded">{t('recommendations.saveAmount', { amount: '$30/yr' })}</span>
          </div>
          <p className="mt-4 text-gray-600 text-sm">
            {t('recommendations.switchDesc', { service: 'Netflix' })}
          </p>
          <button className="mt-4 w-full bg-orange-600 text-white py-2 px-4 rounded-md hover:bg-orange-700 transition-colors">
            {t('recommendations.viewOffer')}
          </button>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{t('recommendations.studentDiscount')}</h3>
              <p className="text-sm text-gray-500 mt-1">Spotify</p>
            </div>
            <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded">{t('recommendations.discountOff', { percent: '50%' })}</span>
          </div>
          <p className="mt-4 text-gray-600 text-sm">
            {t('recommendations.studentDesc', { service: 'Spotify' })}
          </p>
          <button className="mt-4 w-full border border-orange-600 text-orange-600 py-2 px-4 rounded-md hover:bg-orange-50 transition-colors">
            {t('recommendations.learnMore')}
          </button>
        </div>
      </div>
    </div>
  );
}
