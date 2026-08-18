import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, CreditCard, Sparkles, BarChart3, User, Menu, Bell, ScanLine, Languages, LayoutTemplate } from 'lucide-react';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';
import { useSubscriptionStore } from '@/store/subscriptionStore';
import { getUpcomingEvents } from '@/lib/cycle';

export default function MainLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();
  const { t, i18n } = useTranslation();
  const { subscriptions, fetchSubscriptions } = useSubscriptionStore();
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    fetchSubscriptions();
    // 定期刷新（每 5 分钟），保证扣款提醒数据新鲜
    const timer = setInterval(() => fetchSubscriptions(), 5 * 60 * 1000);
    return () => clearInterval(timer);
  }, [fetchSubscriptions]);

  const upcoming = getUpcomingEvents(subscriptions, 30);
  const dueSoonCount = upcoming.filter((e) => e.days <= 3).length;

  const navigation = [
    { name: t('common.dashboard'), href: '/', icon: LayoutDashboard },
    { name: t('common.subscriptions'), href: '/subscriptions', icon: CreditCard },
    { name: t('common.templates'), href: '/templates', icon: LayoutTemplate },
    { name: t('common.aiImport'), href: '/ai-import', icon: ScanLine },
    { name: t('common.dealsAI'), href: '/recommendations', icon: Sparkles },
    { name: t('common.analytics'), href: '/analytics', icon: BarChart3 },
    { name: t('common.profile'), href: '/profile', icon: User },
  ];

  const toggleLanguage = () => {
    const newLang = i18n.language === 'zh' ? 'en' : 'zh';
    i18n.changeLanguage(newLang);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={cn(
          "fixed top-0 left-0 z-50 h-screen w-64 bg-white border-r border-gray-200 transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="h-16 flex items-center px-6 border-b border-gray-100">
          <div className="flex items-center gap-2 font-bold text-xl text-orange-600">
            <span>🐻</span>
            <span>BearSub</span>
          </div>
        </div>

        <nav className="p-4 space-y-1">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.name}
                to={item.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                  isActive 
                    ? "bg-orange-50 text-orange-600" 
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                )}
                onClick={() => setIsSidebarOpen(false)}
              >
                <item.icon size={20} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 w-full p-4 border-t border-gray-100">
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold">
              U
            </div>
            <div className="text-sm">
              <div className="font-medium text-gray-900">User</div>
              <div className="text-xs text-gray-500">Free Plan</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header (Mobile) */}
        <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-4 lg:hidden">
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 text-gray-600 hover:bg-gray-100 rounded-md"
          >
            <Menu size={24} />
          </button>
          <div className="font-bold text-lg text-gray-900">BearSub</div>
          <button 
            onClick={toggleLanguage}
            className="p-2 text-gray-600 hover:bg-gray-100 rounded-md"
          >
            <Languages size={24} />
          </button>
        </header>

        {/* Desktop Header (Optional, for notifications etc) */}
        <header className="hidden lg:flex bg-white border-b border-gray-200 h-16 items-center justify-end px-8 space-x-4">
           <button 
             onClick={toggleLanguage}
             className="p-2 text-gray-500 hover:bg-gray-100 rounded-full relative"
             title={i18n.language === 'zh' ? 'Switch to English' : '切换为中文'}
           >
             <Languages size={20} />
             <span className="sr-only">Switch Language</span>
           </button>
           <div className="relative">
             <button
               onClick={() => setShowNotifications((v) => !v)}
               className="p-2 text-gray-500 hover:bg-gray-100 rounded-full relative"
               title={t('common.notifications')}
             >
               <Bell size={20} />
               {upcoming.length > 0 && (
                 <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
               )}
             </button>
             {showNotifications && (
               <>
                 <div className="fixed inset-0 z-30" onClick={() => setShowNotifications(false)} />
                 <div className="absolute right-0 z-40 mt-2 w-80 bg-white rounded-lg shadow-xl border border-gray-100 overflow-hidden">
                   <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                     <span className="text-sm font-semibold text-gray-900">{t('common.notifications')}</span>
                     {dueSoonCount > 0 && (
                       <span className="text-xs text-orange-600">{t('common.dueSoon', { count: dueSoonCount })}</span>
                     )}
                   </div>
                   <div className="max-h-96 overflow-y-auto">
                     {upcoming.length === 0 ? (
                       <div className="px-4 py-8 text-center text-sm text-gray-500">{t('common.noNotifications')}</div>
                     ) : (
                       <ul className="divide-y divide-gray-100">
                         {upcoming.slice(0, 8).map((ev) => (
                           <li key={ev.sub.id} className="px-4 py-3">
                             <div className="flex items-center justify-between gap-2">
                               <span className="text-sm font-medium text-gray-900 truncate">{ev.sub.service_name}</span>
                               <span
                                 className={cn(
                                   'px-1.5 py-0.5 rounded text-xs font-semibold flex-shrink-0',
                                   ev.type === 'charge'
                                     ? 'bg-red-100 text-red-700'
                                     : 'bg-amber-100 text-amber-700',
                                 )}
                               >
                                 {ev.type === 'charge' ? t('common.charge') : t('common.expiry')}
                               </span>
                             </div>
                             <div className="mt-0.5 text-xs text-gray-500">
                               {ev.days === 0
                                 ? t('common.today')
                                 : t('common.inDays', { count: ev.days })}
                               {' · '}
                               {new Date(ev.date).toLocaleDateString()}
                               {' · ¥'}
                               {ev.sub.price}
                             </div>
                           </li>
                         ))}
                       </ul>
                     )}
                   </div>
                 </div>
               </>
             )}
           </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
