import express, { Request, Response } from 'express';
import { requireAuth } from '../utils/auth.js';
import { BILLING_CYCLES } from '../utils/subscriptionDb.js';
import {
  getTemplatesForUser,
  createTemplate,
  updateTemplate,
  deleteTemplate,
  TemplateInput,
} from '../utils/templateDb.js';
import { isSystemTemplateId } from '../utils/systemTemplates.js';

const router = express.Router();

// 所有模板接口都需要登录
router.use(requireAuth);

function getUserId(res: Response): string {
  return res.locals.userId as string;
}

const MAX_OPTION_DEPTH = 5;

/** 递归校验选择树节点 */
function isValidOption(node: unknown, depth: number): boolean {
  if (depth > MAX_OPTION_DEPTH) return false;
  if (!node || typeof node !== 'object') return false;
  const n = node as Record<string, unknown>;
  if (typeof n.label !== 'string' || n.label.length === 0) return false;

  const hasChildren = Array.isArray(n.children) && n.children.length > 0;

  if (hasChildren) {
    // 分组节点：递归校验子节点；自身不应带价格/周期（带也不影响）
    const children = n.children as unknown[];
    return children.every((child) => isValidOption(child, depth + 1));
  }

  // 叶子节点：必须有价格和周期
  return (
    typeof n.price === 'number' &&
    !isNaN(n.price) &&
    n.price >= 0 &&
    BILLING_CYCLES.includes(String(n.billing_cycle) as TemplateInput['billing_cycle']) &&
    (n.reminder_days_before === undefined ||
      (typeof n.reminder_days_before === 'number' &&
        Number.isInteger(n.reminder_days_before) &&
        n.reminder_days_before >= 1 &&
        n.reminder_days_before <= 30))
  );
}

function isValidInput(body: unknown): body is TemplateInput {
  if (!body || typeof body !== 'object') return false;
  const b = body as Record<string, unknown>;
  return (
    typeof b.service_name === 'string' &&
    b.service_name.length > 0 &&
    typeof b.price === 'number' &&
    !isNaN(b.price) &&
    b.price >= 0 &&
    BILLING_CYCLES.includes(String(b.billing_cycle) as TemplateInput['billing_cycle']) &&
    (b.category === undefined || typeof b.category === 'string') &&
    (b.auto_renew === undefined || typeof b.auto_renew === 'boolean') &&
    (b.reminder_days_before === undefined ||
      (typeof b.reminder_days_before === 'number' &&
        Number.isInteger(b.reminder_days_before) &&
        b.reminder_days_before >= 1 &&
        b.reminder_days_before <= 30)) &&
    (b.options === undefined ||
      (Array.isArray(b.options) && b.options.every((o) => isValidOption(o, 0))))
  );
}

// 查询当前用户可用的全部模板（内置系统模板 + 自定义模板）
router.get('/', (req: Request, res: Response) => {
  const templates = getTemplatesForUser(getUserId(res));
  res.json(templates);
});

// 新增模板（只能创建自定义模板）
router.post('/', (req: Request, res: Response) => {
  if (!isValidInput(req.body)) {
    res.status(400).json({ message: 'Invalid template data' });
    return;
  }

  const template = createTemplate(getUserId(res), req.body);
  res.status(201).json(template);
});

// 更新模板（系统模板只读）
router.put('/:id', (req: Request, res: Response) => {
  if (isSystemTemplateId(req.params.id)) {
    res.status(403).json({ message: 'System templates are read-only' });
    return;
  }
  if (!isValidInput(req.body)) {
    res.status(400).json({ message: 'Invalid template data' });
    return;
  }

  const updated = updateTemplate(getUserId(res), req.params.id, req.body);
  if (!updated) {
    res.status(404).json({ message: 'Template not found' });
    return;
  }
  res.json(updated);
});

// 删除模板（系统模板只读）
router.delete('/:id', (req: Request, res: Response) => {
  if (isSystemTemplateId(req.params.id)) {
    res.status(403).json({ message: 'System templates are read-only' });
    return;
  }
  const deleted = deleteTemplate(getUserId(res), req.params.id);
  if (!deleted) {
    res.status(404).json({ message: 'Template not found' });
    return;
  }
  res.json({ success: true });
});

export default router;
