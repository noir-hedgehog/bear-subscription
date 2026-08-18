import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';
import { BillingCycle, isContinuousCycle } from './subscriptionDb.js';
import { SYSTEM_TEMPLATES } from './systemTemplates.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const TEMPLATES_FILE = path.join(__dirname, '../db/templates.json');

/**
 * 模板选择树节点：通用树状结构，支持任意层级。
 * - 叶子节点（无 children 或 children 为空）：必须含 price + billing_cycle
 * - 分组节点（children 非空）：仅用于组织，如 基础版 / 进阶版 / Max → 包月 / 包季 / 包年
 */
export interface TemplateNode {
  label: string;
  price?: number;
  billing_cycle?: BillingCycle;
  reminder_days_before?: number;
  children?: TemplateNode[];
}

export interface SubscriptionTemplate {
  id: string;
  user_id: string;
  service_name: string;
  service_logo?: string;
  price: number;
  billing_cycle: BillingCycle;
  category: string;
  auto_renew: boolean;
  reminder_days_before: number;
  /** 选择树（可选）：任意层级套餐结构 */
  options?: TemplateNode[];
  /** 内置系统模板（所有用户可见，不可编辑/删除） */
  is_system?: boolean;
  created_at: string;
  updated_at: string;
}

export type TemplateInput = Omit<
  SubscriptionTemplate,
  'id' | 'user_id' | 'created_at' | 'updated_at' | 'auto_renew' | 'reminder_days_before' | 'options'
> & {
  auto_renew?: boolean;
  reminder_days_before?: number;
  options?: TemplateNode[];
};

function ensureFile(): void {
  const dir = path.dirname(TEMPLATES_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(TEMPLATES_FILE)) {
    fs.writeFileSync(TEMPLATES_FILE, '[]', 'utf-8');
  }
}

export function getTemplates(): SubscriptionTemplate[] {
  try {
    ensureFile();
    const data = fs.readFileSync(TEMPLATES_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.log('Error reading templates file:', error);
    return [];
  }
}

export function saveTemplates(templates: SubscriptionTemplate[]): void {
  ensureFile();
  fs.writeFileSync(TEMPLATES_FILE, JSON.stringify(templates, null, 2), 'utf-8');
}

export function getTemplatesByUser(userId: string): SubscriptionTemplate[] {
  return getTemplates().filter((template) => template.user_id === userId);
}

/** 返回系统模板 + 当前用户的自定义模板（系统模板在前） */
export function getTemplatesForUser(userId: string): SubscriptionTemplate[] {
  return [...SYSTEM_TEMPLATES, ...getTemplatesByUser(userId)];
}

export function createTemplate(userId: string, input: TemplateInput): SubscriptionTemplate {
  const templates = getTemplates();
  const now = new Date().toISOString();
  const template: SubscriptionTemplate = {
    ...input,
    id: uuidv4(),
    user_id: userId,
    service_logo: input.service_logo ?? '',
    category: input.category ?? 'Other',
    auto_renew: isContinuousCycle(input.billing_cycle) ? true : (input.auto_renew ?? true),
    reminder_days_before: input.reminder_days_before ?? 3,
    created_at: now,
    updated_at: now,
  };
  templates.push(template);
  saveTemplates(templates);
  return template;
}

export function updateTemplate(
  userId: string,
  id: string,
  updates: Partial<TemplateInput>,
): SubscriptionTemplate | null {
  const templates = getTemplates();
  const index = templates.findIndex((template) => template.id === id && template.user_id === userId);
  if (index === -1) return null;

  const next = { ...templates[index], ...updates, updated_at: new Date().toISOString() };
  // 连续周期强制自动续费
  if (next.billing_cycle && isContinuousCycle(next.billing_cycle)) {
    next.auto_renew = true;
  }
  templates[index] = next;
  saveTemplates(templates);
  return templates[index];
}

export function deleteTemplate(userId: string, id: string): boolean {
  const templates = getTemplates();
  const filtered = templates.filter(
    (template) => !(template.id === id && template.user_id === userId),
  );
  if (filtered.length === templates.length) return false;
  saveTemplates(filtered);
  return true;
}
