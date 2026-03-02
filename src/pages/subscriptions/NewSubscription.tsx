import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useSubscriptionStore } from '@/store/subscriptionStore';
import { Loader2, ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PRESET_SERVICES, CATEGORIES } from '@/constants/services';
import { ServiceLogo } from '@/components/ServiceLogo';

export default function NewSubscription() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { addSubscription } = useSubscriptionStore();
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [suggestions, setSuggestions] = useState<typeof PRESET_SERVICES>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [previewName, setPreviewName] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState({
    service_name: '',
    service_logo: '',
    price: '',
    billing_cycle: 'monthly',
    start_date: new Date().toISOString().split('T')[0],
    category: 'Other',
    auto_renew: true
  });

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [wrapperRef]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));

    if (name === 'service_name') {
      if (value.length > 0) {
        const filtered = PRESET_SERVICES.filter(service => 
          service.name.toLowerCase().includes(value.toLowerCase())
        );
        setSuggestions(filtered);
        setShowSuggestions(true);
      } else {
        setShowSuggestions(false);
      }
    }
  };

  const selectService = (service: typeof PRESET_SERVICES[0]) => {
    setFormData(prev => ({
      ...prev,
      service_name: service.name,
      category: service.category,
      price: service.price.toString(),
      billing_cycle: service.cycle,
      service_logo: service.logo
    }));
    setPreviewName(service.name);
    setShowSuggestions(false);
  };

  const calculateEndDate = (start: string, cycle: string) => {
    const date = new Date(start);
    if (cycle === 'monthly') {
      date.setMonth(date.getMonth() + 1);
    } else if (cycle === 'yearly') {
      date.setFullYear(date.getFullYear() + 1);
    } else if (cycle === 'quarterly') {
      date.setMonth(date.getMonth() + 3);
    }
    return date.toISOString().split('T')[0];
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const end_date = calculateEndDate(formData.start_date, formData.billing_cycle);
      
      // Remove benefits from payload
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { benefits, ...subscriptionData } = {
        service_name: formData.service_name,
        service_logo: formData.service_logo || '',
        price: parseFloat(formData.price),
        billing_cycle: formData.billing_cycle as 'monthly' | 'quarterly' | 'yearly',
        start_date: formData.start_date,
        end_date: end_date,
        auto_renew: formData.auto_renew,
        category: formData.category,
        status: 'active' as const,
        benefits: [] 
      };
      
      await addSubscription(subscriptionData);

      navigate('/');
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError(String(err));
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6 flex items-center">
        <button 
          onClick={() => navigate(-1)}
          className="mr-4 p-2 rounded-full hover:bg-gray-100 text-gray-600"
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-2xl font-bold text-gray-900">{t('subscriptions.newSubscription')}</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-white shadow rounded-lg p-6 space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md text-sm">
            {error}
          </div>
        )}

        <div className="flex justify-center mb-6">
          <div className="relative">
            <ServiceLogo 
              src={formData.service_logo} 
              alt="Service Logo" 
              className="h-20 w-20 rounded-full border-2 border-orange-100 object-cover"
              fallbackText={previewName || '?'}
            />
          </div>
        </div>

        <div className="relative" ref={wrapperRef}>
          <label className="block text-sm font-medium text-gray-700">{t('subscriptions.serviceName')}</label>
          <input
            type="text"
            name="service_name"
            required
            value={formData.service_name}
            onChange={handleChange}
            onFocus={() => {
              if (formData.service_name) setShowSuggestions(true);
              else setSuggestions(PRESET_SERVICES.slice(0, 5));
            }}
            onBlur={() => {
              // Delay hiding suggestions to allow clicking them
              setTimeout(() => setShowSuggestions(false), 200);
              // Update preview name on blur
              setPreviewName(formData.service_name);
            }}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 sm:text-sm p-2 border"
            placeholder={t('subscriptions.serviceNamePlaceholder')}
            autoComplete="off"
          />
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute z-10 w-full mt-1 bg-white shadow-lg max-h-60 rounded-md py-1 text-base ring-1 ring-black ring-opacity-5 overflow-auto focus:outline-none sm:text-sm">
              {suggestions.map((service, index) => (
                <div
                  key={index}
                  className="cursor-pointer select-none relative py-2 pl-3 pr-9 hover:bg-orange-50"
                  onClick={() => selectService(service)}
                >
                  <div className="flex justify-between">
                    <span className="font-medium block truncate">{service.name}</span>
                    <span className="text-gray-500 text-xs">
                      ¥{service.price}/{t(`subscriptions.cycles.${service.cycle}`)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-700">{t('subscriptions.price')}</label>
            <div className="mt-1 relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-500 sm:text-sm">¥</span>
              </div>
              <input
                type="number"
                name="price"
                required
                step="0.01"
                min="0"
                value={formData.price}
                onChange={handleChange}
                className="focus:ring-orange-500 focus:border-orange-500 block w-full pl-7 pr-12 sm:text-sm border-gray-300 rounded-md p-2 border"
                placeholder="0.00"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">{t('subscriptions.billingCycle')}</label>
            <select
              name="billing_cycle"
              value={formData.billing_cycle}
              onChange={handleChange}
              className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
            >
              <option value="monthly">{t('subscriptions.cycles.monthly')}</option>
              <option value="yearly">{t('subscriptions.cycles.yearly')}</option>
              <option value="quarterly">{t('subscriptions.cycles.quarterly')}</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-700">{t('subscriptions.startDate')}</label>
            <input
              type="date"
              name="start_date"
              required
              value={formData.start_date}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 sm:text-sm p-2 border"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">{t('subscriptions.category')}</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
            >
              {CATEGORIES.map(category => (
                <option key={category} value={category}>
                  {t(`subscriptions.categories.${category}`)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center">
          <input
            id="auto_renew"
            name="auto_renew"
            type="checkbox"
            checked={formData.auto_renew}
            onChange={handleChange}
            className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
          />
          <label htmlFor="auto_renew" className="ml-2 block text-sm text-gray-900">
            {t('subscriptions.autoRenew')}
          </label>
        </div>

        <div className="pt-4">
          <button
            type="submit"
            disabled={isLoading}
            className={cn(
              "w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500",
              isLoading && "opacity-70 cursor-not-allowed"
            )}
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : t('subscriptions.save')}
          </button>
        </div>
      </form>
    </div>
  );
}
