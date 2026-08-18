import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useTemplateStore, TemplateInput } from '@/store/templateStore';
import { ServiceLogo } from '@/components/ServiceLogo';
import { CATEGORIES } from '@/constants/services';
import { BILLING_CYCLES, cycleI18nKey, isContinuousCycle } from '@/lib/cycle';
import { Plus, Pencil, Trash2, Loader2, X, LayoutTemplate, GitBranch } from 'lucide-react';
import { cn } from '@/lib/utils';
import { TemplateNode } from '@/types';

const EMPTY_FORM: TemplateInput = {
  service_name: '',
  service_logo: '',
  price: 0,
  billing_cycle: 'monthly',
  category: 'Other',
  auto_renew: true,
  reminder_days_before: 3,
  options: [],
};

// —— 选择树不可变更新工具 ——

function updateNodeAt(
  nodes: TemplateNode[],
  path: number[],
  updater: (node: TemplateNode) => TemplateNode,
): TemplateNode[] {
  const [head, ...rest] = path;
  return nodes.map((node, i) => {
    if (i !== head) return node;
    if (rest.length === 0) return updater(node);
    return { ...node, children: updateNodeAt(node.children ?? [], rest, updater) };
  });
}

function removeNodeAt(nodes: TemplateNode[], path: number[]): TemplateNode[] {
  const [head, ...rest] = path;
  if (rest.length === 0) return nodes.filter((_, i) => i !== head);
  return nodes.map((node, i) =>
    i === head ? { ...node, children: removeNodeAt(node.children ?? [], rest) } : node,
  );
}

function insertChildAt(
  nodes: TemplateNode[],
  path: number[],
  child: TemplateNode,
): TemplateNode[] {
  const [head, ...rest] = path;
  return nodes.map((node, i) => {
    if (i !== head) return node;
    if (rest.length === 0) return { ...node, children: [...(node.children ?? []), child] };
    return { ...node, children: insertChildAt(node.children ?? [], rest, child) };
  });
}

/** 递归树节点编辑器：分组节点显示名称，叶子节点显示名称+价格+周期 */
function OptionTreeEditor({
  nodes,
  path,
  depth,
  onChange,
  onAddChild,
  onRemove,
  tr,
}: {
  nodes: TemplateNode[];
  path: number[];
  depth: number;
  onChange: (path: number[], updater: (node: TemplateNode) => TemplateNode) => void;
  onAddChild: (path: number[]) => void;
  onRemove: (path: number[]) => void;
  tr: (key: string, options?: Record<string, unknown>) => string;
}) {
  return (
    <div className="space-y-2">
      {nodes.map((node, i) => {
        const p = [...path, i];
        const isGroup = (node.children?.length ?? 0) > 0;
        return (
          <div key={p.join('-')} className="space-y-2">
            <div
              className="flex flex-wrap items-center gap-2"
              style={{ paddingLeft: depth * 20 }}
            >
              <input
                type="text"
                value={node.label}
                onChange={(e) => onChange(p, (n) => ({ ...n, label: e.target.value }))}
                placeholder={
                  depth === 0
                    ? tr('templates.optionLabelPlaceholder')
                    : tr('templates.planLabelPlaceholder')
                }
                className="w-28 rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 sm:text-sm p-1.5 border"
              />
              {isGroup ? (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-500">
                  {tr('templates.groupTag')}
                </span>
              ) : (
                <>
                  <div className="flex items-center gap-1">
                    <span className="text-gray-400 text-sm">¥</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={node.price || ''}
                      onChange={(e) =>
                        onChange(p, (n) => ({ ...n, price: parseFloat(e.target.value) || 0 }))
                      }
                      className="w-20 rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 sm:text-sm p-1.5 border"
                      placeholder="0.00"
                    />
                  </div>
                  <select
                    value={node.billing_cycle}
                    onChange={(e) =>
                      onChange(p, (n) => ({
                        ...n,
                        billing_cycle: e.target.value as TemplateNode['billing_cycle'],
                      }))
                    }
                    className="w-32 py-1.5 px-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                  >
                    {BILLING_CYCLES.map((c) => (
                      <option key={c} value={c}>
                        {tr(cycleI18nKey(c))}
                      </option>
                    ))}
                  </select>
                </>
              )}
              <button
                type="button"
                onClick={() => onAddChild(p)}
                className="p-1.5 text-gray-400 hover:text-orange-600 rounded"
                title={tr('templates.addChild')}
              >
                <Plus size={15} />
              </button>
              <button
                type="button"
                onClick={() => onRemove(p)}
                className="p-1.5 text-gray-400 hover:text-red-600 rounded"
                title={tr('templates.delete')}
              >
                <Trash2 size={15} />
              </button>
            </div>
            {isGroup && (
              <OptionTreeEditor
                nodes={node.children ?? []}
                path={p}
                depth={depth + 1}
                onChange={onChange}
                onAddChild={onAddChild}
                onRemove={onRemove}
                tr={tr}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

/** 递归渲染选择树摘要（卡片展示用） */
function renderOptionSummary(
  nodes: TemplateNode[],
  tr: (key: string, options?: Record<string, unknown>) => string,
): React.ReactNode {
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      {nodes.map((node, i) => {
        const isGroup = (node.children?.length ?? 0) > 0;
        if (isGroup) {
          return (
            <span key={i} className="inline-flex flex-wrap items-center gap-1">
              <span className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 text-xs">
                {node.label}
              </span>
              <span className="text-gray-300">›</span>
              {renderOptionSummary(node.children ?? [], tr)}
            </span>
          );
        }
        return (
          <span
            key={i}
            className="px-1.5 py-0.5 rounded bg-orange-50 text-orange-700 text-xs"
            title={tr(cycleI18nKey(node.billing_cycle ?? 'monthly'))}
          >
            {node.label} ¥{node.price}
          </span>
        );
      })}
    </span>
  );
}

export default function Templates() {
  const { t } = useTranslation();
  const { templates, fetchTemplates, addTemplate, updateTemplate, deleteTemplate, isLoading } =
    useTemplateStore();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<TemplateInput>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setShowForm(false);
    setError('');
  };

  const startCreate = () => {
    setForm({ ...EMPTY_FORM });
    setEditingId(null);
    setShowForm(true);
  };

  const startEdit = (id: string) => {
    const tmpl = templates.find((x) => x.id === id);
    if (!tmpl) return;
    setForm({
      service_name: tmpl.service_name,
      service_logo: tmpl.service_logo ?? '',
      price: tmpl.price,
      billing_cycle: tmpl.billing_cycle,
      category: tmpl.category,
      auto_renew: tmpl.auto_renew,
      reminder_days_before: tmpl.reminder_days_before,
      options: tmpl.options ? JSON.parse(JSON.stringify(tmpl.options)) : [],
    });
    setEditingId(id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value, type } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]:
        type === 'checkbox'
          ? (e.target as HTMLInputElement).checked
          : name === 'price'
            ? parseFloat(value) || 0
            : name === 'reminder_days_before'
              ? parseInt(value, 10) || 3
              : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.service_name.trim()) {
      setError(t('templates.errors.nameRequired'));
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const payload: TemplateInput = { ...form };
      // 空选择树不上送
      if (!payload.options || payload.options.length === 0) {
        delete payload.options;
      }
      if (editingId) {
        await updateTemplate(editingId, payload);
      } else {
        await addTemplate(payload);
      }
      resetForm();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSubmitting(false);
    }
  };

  // —— 选择树编辑 ——
  const setOptions = (options: TemplateNode[]) =>
    setForm((prev) => ({ ...prev, options }));

  const addRootNode = () => {
    setOptions([...(form.options ?? []), { label: '', price: 0, billing_cycle: 'monthly' }]);
  };

  const addChildNode = (path: number[]) => {
    setOptions(
      insertChildAt(form.options ?? [], path, {
        label: '',
        price: 0,
        billing_cycle: 'monthly',
      }),
    );
  };

  const removeNode = (path: number[]) => {
    setOptions(removeNodeAt(form.options ?? [], path));
  };

  const updateNode = (path: number[], updater: (node: TemplateNode) => TemplateNode) => {
    setOptions(updateNodeAt(form.options ?? [], path, updater));
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(t('templates.confirmDelete', { name }))) return;
    try {
      await deleteTemplate(id);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const cycle = form.billing_cycle;
  const continuous = isContinuousCycle(cycle);

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('templates.title')}</h1>
          <p className="text-sm text-gray-500 mt-1">{t('templates.subtitle')}</p>
        </div>
        {!showForm && (
          <button
            onClick={startCreate}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-orange-600 hover:bg-orange-700"
          >
            <Plus className="mr-2 h-4 w-4" />
            {t('templates.create')}
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md text-sm">
          {error}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white shadow rounded-lg p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">
              {editingId ? t('templates.editTitle') : t('templates.createTitle')}
            </h3>
            <button type="button" onClick={resetForm} className="p-2 text-gray-400 hover:text-gray-600">
              <X size={18} />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700">{t('templates.serviceName')}</label>
              <input
                type="text"
                name="service_name"
                required
                value={form.service_name}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 sm:text-sm p-2 border"
                placeholder={t('templates.serviceNamePlaceholder')}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">{t('templates.price')}</label>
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
                  value={form.price || ''}
                  onChange={handleChange}
                  className="focus:ring-orange-500 focus:border-orange-500 block w-full pl-7 pr-12 sm:text-sm border-gray-300 rounded-md p-2 border"
                  placeholder="0.00"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">{t('templates.billingCycle')}</label>
              <select
                name="billing_cycle"
                value={form.billing_cycle}
                onChange={handleChange}
                className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
              >
                {BILLING_CYCLES.map((c) => (
                  <option key={c} value={c}>
                    {t(cycleI18nKey(c))}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">{t('templates.category')}</label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {t(`subscriptions.categories.${c}`)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">{t('templates.reminderDays')}</label>
              <select
                name="reminder_days_before"
                value={form.reminder_days_before}
                onChange={handleChange}
                className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
              >
                {[1, 2, 3, 5, 7, 14].map((d) => (
                  <option key={d} value={d}>
                    {t('templates.daysBefore', { count: d })}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end pb-1">
              <label className="flex items-center gap-2 text-sm text-gray-900">
                <input
                  type="checkbox"
                  name="auto_renew"
                  checked={continuous ? true : form.auto_renew}
                  disabled={continuous}
                  onChange={handleChange}
                  className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded disabled:opacity-50"
                />
                {t('templates.autoRenew')}
              </label>
            </div>
          </div>

          {/* 选择树编辑（可选，任意层级） */}
          <div className="sm:col-span-2 border-t border-gray-100 pt-4">
            <div className="flex items-center gap-2 mb-2">
              <GitBranch className="h-4 w-4 text-orange-600" />
              <label className="text-sm font-medium text-gray-700">{t('templates.options')}</label>
              <span className="text-xs text-gray-400">{t('templates.optionsHint')}</span>
            </div>
            {(form.options ?? []).length === 0 ? (
              <p className="text-xs text-gray-400 mb-2">{t('templates.noOptions')}</p>
            ) : (
              <OptionTreeEditor
                nodes={form.options ?? []}
                path={[]}
                depth={0}
                onChange={updateNode}
                onAddChild={addChildNode}
                onRemove={removeNode}
                tr={t}
              />
            )}
            <button
              type="button"
              onClick={addRootNode}
              className="mt-2 inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-orange-200 text-orange-600 text-xs font-medium hover:bg-orange-50"
            >
              <Plus className="h-3.5 w-3.5" />
              {t('templates.addOption')}
            </button>
          </div>

          {continuous && (
            <p className="text-xs text-orange-600">{t('templates.continuousHint')}</p>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className={cn(
                'inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-orange-600 hover:bg-orange-700 disabled:opacity-70',
              )}
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : t('templates.save')}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50"
            >
              {t('templates.cancel')}
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <div className="flex justify-center items-center h-40">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
        </div>
      ) : templates.length === 0 ? (
        <div className="bg-white p-12 rounded-lg border border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-500">
          <LayoutTemplate className="w-16 h-16 mb-4 text-gray-300" />
          <h3 className="text-lg font-medium text-gray-900">{t('templates.empty')}</h3>
          <p className="text-sm mt-1">{t('templates.emptyDesc')}</p>
        </div>
      ) : (
        <div className="space-y-8">
          {CATEGORIES.map((cat) => {
            const items = templates.filter((tmpl) => tmpl.category === cat);
            if (items.length === 0) return null;
            return (
              <section key={cat}>
                <div className="flex items-center gap-2 mb-3">
                  <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                    {t(`subscriptions.categories.${cat}`)}
                  </h3>
                  <span className="text-xs text-gray-400">{items.length}</span>
                </div>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {items.map((tmpl) => (
                    <li key={tmpl.id} className="bg-white shadow rounded-lg p-4 flex items-start gap-4">
                      <ServiceLogo
                        className="h-12 w-12 rounded-full flex-shrink-0"
                        src={tmpl.service_logo}
                        alt={tmpl.service_name}
                        fallbackText={tmpl.service_name}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-semibold text-gray-900 truncate">{tmpl.service_name}</h4>
                          {tmpl.is_system ? (
                            <span className="px-1.5 py-0.5 rounded bg-orange-50 text-orange-600 text-xs font-medium flex-shrink-0">
                              {t('templates.builtin')}
                            </span>
                          ) : (
                            <div className="flex gap-1 flex-shrink-0">
                              <button
                                onClick={() => startEdit(tmpl.id)}
                                className="p-1.5 text-gray-400 hover:text-orange-600 rounded"
                                title={t('templates.edit')}
                              >
                                <Pencil size={15} />
                              </button>
                              <button
                                onClick={() => handleDelete(tmpl.id, tmpl.service_name)}
                                className="p-1.5 text-gray-400 hover:text-red-600 rounded"
                                title={t('templates.delete')}
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          )}
                        </div>
                        <div className="mt-1 flex items-center gap-2 flex-wrap text-sm text-gray-500">
                          <span className="font-bold text-gray-900">¥{tmpl.price}</span>
                          <span>/ {t(cycleI18nKey(tmpl.billing_cycle))}</span>
                          <span className="px-1.5 py-0.5 rounded bg-gray-100 text-xs">
                            {t(`subscriptions.categories.${tmpl.category}`)}
                          </span>
                        </div>
                        <div className="mt-1 text-xs text-gray-400">
                          {t('templates.remindBefore', { count: tmpl.reminder_days_before })}
                          {tmpl.auto_renew && ` · ${t('templates.autoRenewTag')}`}
                        </div>
                        {tmpl.options && tmpl.options.length > 0 && (
                          <div className="mt-2">{renderOptionSummary(tmpl.options, t)}</div>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
