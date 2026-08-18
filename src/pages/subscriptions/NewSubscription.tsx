import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useSubscriptionStore } from '@/store/subscriptionStore';
import { useTemplateStore } from '@/store/templateStore';
import { Loader2, ArrowLeft, LayoutTemplate } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PRESET_SERVICES, CATEGORIES } from '@/constants/services';
import { ServiceLogo } from '@/components/ServiceLogo';
import {
  BILLING_CYCLES,
  cycleI18nKey,
  isContinuousCycle,
  calculateEndDate,
} from '@/lib/cycle';
import { BillingCycle, SubscriptionTemplate, TemplateNode } from '@/types';

interface FormData {
  service_name: string;
  service_logo: string;
  price: string;
  billing_cycle: string;
  start_date: string;
  category: string;
  auto_renew: boolean;
  reminder_enabled: boolean;
  reminder_days_before: number;
}

const DEFAULT_FORM: FormData = {
  service_name: '',
  service_logo: '',
  price: '',
  billing_cycle: 'monthly',
  start_date: new Date().toISOString().split('T')[0],
  category: 'Other',
  auto_renew: true,
  reminder_enabled: true,
  reminder_days_before: 3,
};

export default function NewSubscription() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { addSubscription } = useSubscriptionStore();
  const { templates, fetchTemplates } = useTemplateStore();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [suggestions, setSuggestions] = useState<typeof PRESET_SERVICES>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [previewName, setPreviewName] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState<FormData>(DEFAULT_FORM);
  /** 当前选中模板（带选择树），用于逐层选择套餐 */
  const [selectedTemplate, setSelectedTemplate] = useState<SubscriptionTemplate | null>(null);
  /** 选择树中的已选路径（每层索引） */
  const [selectedPath, setSelectedPath] = useState<number[]>([]);

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [wrapperRef]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        type === 'checkbox'
          ? (e.target as HTMLInputElement).checked
          : name === 'reminder_days_before'
            ? parseInt(value, 10) || 3
            : value,
    }));

    if (name === 'service_name') {
      if (value.length > 0) {
        const filtered = PRESET_SERVICES.filter((service) =>
          service.name.toLowerCase().includes(value.toLowerCase()),
        );
        setSuggestions(filtered);
        setShowSuggestions(true);
      } else {
        setShowSuggestions(false);
      }
    }
  };

  const selectService = (service: (typeof PRESET_SERVICES)[0]) => {
    setFormData((prev) => ({
      ...prev,
      service_name: service.name,
      category: service.category,
      price: service.price.toString(),
      billing_cycle: service.cycle,
      service_logo: service.logo,
    }));
    setPreviewName(service.name);
    setShowSuggestions(false);
  };

  /** 从模板一键填充表单；模板带选择树时展开逐层选择 */
  const applyTemplate = (template: SubscriptionTemplate) => {
    setFormData((prev) => ({
      ...prev,
      service_name: template.service_name,
      service_logo: template.service_logo ?? '',
      price: template.price.toString(),
      billing_cycle: template.billing_cycle,
      category: template.category,
      auto_renew: template.auto_renew,
      reminder_days_before: template.reminder_days_before,
    }));
    setPreviewName(template.service_name);
    setShowSuggestions(false);
    setSelectedTemplate(template);
    setSelectedPath([]);
  };

  /** 沿已选路径取节点 */
  const nodeAtPath = (path: number[]): TemplateNode | null => {
    let nodes = selectedTemplate?.options ?? [];
    let node: TemplateNode | null = null;
    for (const idx of path) {
      node = nodes[idx] ?? null;
      if (!node) return null;
      nodes = node.children ?? [];
    }
    return node;
  };

  /** 当前待选层的节点列表 */
  const currentNodeList = (): TemplateNode[] => {
    let nodes = selectedTemplate?.options ?? [];
    for (const idx of selectedPath) {
      const n = nodes[idx];
      if (!n || !n.children || n.children.length === 0) return [];
      nodes = n.children;
    }
    return nodes;
  };

  /** 点击节点：分组则下钻，叶子则填充表单 */
  const handleOptionClick = (node: TemplateNode, index: number) => {
    if (node.children && node.children.length > 0) {
      setSelectedPath((p) => [...p, index]);
      return;
    }
    setFormData((prev) => ({
      ...prev,
      price: (node.price ?? 0).toString(),
      billing_cycle: (node.billing_cycle ?? prev.billing_cycle) as FormData['billing_cycle'],
      reminder_days_before: node.reminder_days_before ?? prev.reminder_days_before,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const cycle = formData.billing_cycle as BillingCycle;
      const continuous = isContinuousCycle(cycle);

      const end_date = calculateEndDate(formData.start_date, cycle);

      await addSubscription({
        service_name: formData.service_name,
        service_logo: formData.service_logo || '',
        price: parseFloat(formData.price),
        billing_cycle: cycle,
        start_date: formData.start_date,
        end_date: end_date,
        auto_renew: continuous ? true : formData.auto_renew,
        category: formData.category,
        status: 'active',
        reminder_enabled: formData.reminder_enabled,
        reminder_days_before: formData.reminder_days_before,
      });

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

  const selectedCycle = formData.billing_cycle as BillingCycle;
  const isContinuous = isContinuousCycle(selectedCycle);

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

      {/* 模板选择区 */}
      {templates.length > 0 && (
        <div className="mb-6 bg-white shadow rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <LayoutTemplate className="h-4 w-4 text-orange-600" />
            <h2 className="text-sm font-semibold text-gray-900">{t('subscriptions.fromTemplate')}</h2>
            <span className="text-xs text-gray-400">{t('subscriptions.fromTemplateHint')}</span>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {templates.map((tmpl) => (
              <button
                key={tmpl.id}
                type="button"
                onClick={() => applyTemplate(tmpl)}
                className={cn(
                  'flex-shrink-0 flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-colors',
                  selectedTemplate?.id === tmpl.id
                    ? 'border-orange-500 bg-orange-50 text-orange-700'
                    : 'border-gray-200 hover:border-orange-300 hover:bg-orange-50 text-gray-700',
                )}
              >
                <ServiceLogo
                  className="h-6 w-6 rounded-full"
                  src={tmpl.service_logo}
                  alt={tmpl.service_name}
                  fallbackText={tmpl.service_name}
                />
                <span className="whitespace-nowrap">{tmpl.service_name}</span>
                <span className="text-xs text-gray-400 whitespace-nowrap">
                  ¥{tmpl.price}
                </span>
                {tmpl.options && tmpl.options.length > 0 && (
                  <span className="text-[10px] px-1 py-0.5 rounded bg-orange-100 text-orange-600 whitespace-nowrap">
                    {tmpl.options.length} {t('subscriptions.planCount')}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* 套餐选择树：模板带 options 时逐层选择 */}
          {selectedTemplate && selectedTemplate.options && selectedTemplate.options.length > 0 && (
            <div className="mt-3">
              {/* 面包屑 */}
              <div className="flex flex-wrap items-center gap-1 mb-2 text-xs">
                <button
                  type="button"
                  onClick={() => setSelectedPath([])}
                  className={cn(
                    'px-2 py-0.5 rounded',
                    selectedPath.length === 0
                      ? 'bg-orange-600 text-white font-medium'
                      : 'text-gray-500 hover:text-orange-600',
                  )}
                >
                  {t('subscriptions.selectPlan')}
                </button>
                {selectedPath.map((idx, level) => {
                  const node = nodeAtPath(selectedPath.slice(0, level + 1));
                  if (!node) return null;
                  return (
                    <React.Fragment key={level}>
                      <span className="text-gray-300">›</span>
                      <button
                        type="button"
                        onClick={() => setSelectedPath(selectedPath.slice(0, level + 1))}
                        className={cn(
                          'px-2 py-0.5 rounded',
                          level === selectedPath.length - 1
                            ? 'bg-orange-600 text-white font-medium'
                            : 'text-gray-500 hover:text-orange-600',
                        )}
                      >
                        {node.label}
                      </button>
                    </React.Fragment>
                  );
                })}
              </div>
              {/* 当前层节点 */}
              <div className="flex flex-wrap gap-2">
                {currentNodeList().map((node, index) => {
                  const isGroup = (node.children?.length ?? 0) > 0;
                  return (
                    <button
                      key={index}
                      type="button"
                      onClick={() => handleOptionClick(node, index)}
                      className={cn(
                        'px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors',
                        isGroup
                          ? 'border-gray-200 bg-white text-gray-600 hover:border-orange-300 hover:bg-orange-50'
                          : 'border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100',
                      )}
                    >
                      {node.label}
                      {isGroup ? (
                        <span className="ml-1 text-gray-400">›</span>
                      ) : (
                        <span className="ml-1 text-gray-500">
                          ¥{node.price}
                          <span className="ml-0.5">
                            /{t(cycleI18nKey(node.billing_cycle ?? 'monthly'))}
                          </span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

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
              setTimeout(() => setShowSuggestions(false), 200);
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
                      ¥{service.price}/{t(cycleI18nKey(service.cycle as never))}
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
              <optgroup label={t('subscriptions.cycleGroups.oneTime')}>
                {BILLING_CYCLES.filter((c) => !isContinuousCycle(c)).map((c) => (
                  <option key={c} value={c}>
                    {t(cycleI18nKey(c))}
                  </option>
                ))}
              </optgroup>
              <optgroup label={t('subscriptions.cycleGroups.continuous')}>
                {BILLING_CYCLES.filter((c) => isContinuousCycle(c)).map((c) => (
                  <option key={c} value={c}>
                    {t(cycleI18nKey(c))}
                  </option>
                ))}
              </optgroup>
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
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {t(`subscriptions.categories.${category}`)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-3 bg-gray-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <label htmlFor="auto_renew" className="flex items-center text-sm text-gray-900">
              <input
                id="auto_renew"
                name="auto_renew"
                type="checkbox"
                checked={isContinuous ? true : formData.auto_renew}
                disabled={isContinuous}
                onChange={handleChange}
                className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded disabled:opacity-50"
              />
              <span className="ml-2">{t('subscriptions.autoRenew')}</span>
            </label>
            {isContinuous && (
              <span className="text-xs text-orange-600">{t('subscriptions.continuousHint')}</span>
            )}
          </div>

          <div className="flex items-center justify-between">
            <label htmlFor="reminder_enabled" className="flex items-center text-sm text-gray-900">
              <input
                id="reminder_enabled"
                name="reminder_enabled"
                type="checkbox"
                checked={formData.reminder_enabled}
                onChange={handleChange}
                className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
              />
              <span className="ml-2">{t('subscriptions.reminderEnabled')}</span>
            </label>
            {formData.reminder_enabled && (
              <div className="flex items-center gap-2 text-sm">
                <span className="text-gray-500">{t('subscriptions.reminderDaysBefore')}</span>
                <select
                  name="reminder_days_before"
                  value={formData.reminder_days_before}
                  onChange={handleChange}
                  className="py-1 px-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                >
                  {[1, 2, 3, 5, 7, 14].map((d) => (
                    <option key={d} value={d}>
                      {t('subscriptions.daysBefore', { count: d })}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
          <p className="text-xs text-gray-400">
            {isContinuous
              ? t('subscriptions.reminderChargeHint')
              : t('subscriptions.reminderRenewHint')}
          </p>
        </div>

        <div className="pt-4">
          <button
            type="submit"
            disabled={isLoading}
            className={cn(
              'w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500',
              isLoading && 'opacity-70 cursor-not-allowed',
            )}
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : t('subscriptions.save')}
          </button>
        </div>
      </form>
    </div>
  );
}
