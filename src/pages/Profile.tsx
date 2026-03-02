import React from 'react';
import { User, Settings, LogOut } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/store/authStore';

export default function Profile() {
  const { t } = useTranslation();
  const { user, signOut } = useAuthStore();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex items-center space-x-6">
        <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center text-3xl font-bold text-orange-600">
          {user?.user_metadata?.name?.charAt(0) || user?.email?.charAt(0) || 'U'}
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{user?.user_metadata?.name || t('common.user')}</h2>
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
        <div className="p-4 flex items-center justify-between hover:bg-gray-50 cursor-pointer">
          <div className="flex items-center space-x-3">
            <Settings className="text-gray-400" />
            <span className="text-gray-700 font-medium">{t('profile.preferences')}</span>
          </div>
          <span className="text-gray-400">&gt;</span>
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
