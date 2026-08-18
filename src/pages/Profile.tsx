import React from 'react';
import { User, Settings, LogOut, CalendarDays, CalendarRange } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/store/authStore';
import { useSettingsStore } from '@/store/settingsStore';
import { cn } from '@/lib/utils';

export default function Profile() {
  const { t } = useTranslation();
  const { user, signOut } = useAuthStore();
  const { costDisplay, setCostDisplay } = useSettingsStore();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex items-center space-x-6">
        <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center text-3xl font-bold text-orange-600">
          {user?.name?.charAt(0) || user?.email?.charAt(0) || 'U'}
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{user?.name || t('common.user')}</h2>
          <p className="text-gray-500">{user?.email}</p>
          <span className="mt-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            {t('common.freePlan')}
          </span>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 divide-y divide-gray-200">
        <div className="p-4 flex items-center justify-between hover:bg-gray-50 cursor-pointer">
          <div className="flex items-center space-x-3">
            <User className="text-gray-400" />
            <span className="text-gray-700 font-medium">{t('profile.editProfile')}</span>
          </div>
          <span className="text-gray-400">&gt;</span>
        </div>

        {/* 偏好设置：支出显示方式 */}
        <div className="p-4">
          <div className="flex items-center space-x-3 mb-3">
            <Settings className="text-gray-400" />
            <span className="text-gray-700 font-medium">{t('profile.preferences')}</span>
          </div>
          <div className="ml-9">
            <p className="text-sm text-gray-500 mb-2">{t('profile.costDisplayLabel')}</p>
            <div className="grid grid-cols-2 gap-2 max-w-xs">
              <button
                onClick={() => setCostDisplay('monthly')}
                className={cn(
                  'flex items-center justify-center gap-2 px-3 py-2 rounded-md border text-sm font-medium transition-colors',
                  costDisplay === 'monthly'
                    ? 'border-orange-500 bg-orange-50 text-orange-700'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50',
                )}
              >
                <CalendarRange className="h-4 w-4" />
                {t('profile.costMonthly')}
              </button>
              <button
                onClick={() => setCostDisplay('daily')}
                className={cn(
                  'flex items-center justify-center gap-2 px-3 py-2 rounded-md border text-sm font-medium transition-colors',
                  costDisplay === 'daily'
                    ? 'border-orange-500 bg-orange-50 text-orange-700'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50',
                )}
              >
                <CalendarDays className="h-4 w-4" />
                {t('profile.costDaily')}
              </button>
            </div>
          </div>
        </div>

        <div 
          className="p-4 flex items-center justify-between hover:bg-red-50 cursor-pointer text-red-600"
          onClick={() => signOut()}
        >
          <div className="flex items-center space-x-3">
            <LogOut />
            <span className="font-medium">{t('common.signOut')}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
