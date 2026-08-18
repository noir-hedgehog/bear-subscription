import express, { Request, Response } from 'express';
import { requireAuth } from '../utils/auth.js';
import {
  getSubscriptionsByUser,
  createSubscription,
  updateSubscription,
  deleteSubscription,
  SubscriptionInput,
  BILLING_CYCLES,
} from '../utils/subscriptionDb.js';

const router = express.Router();

// 所有订阅接口都需要登录
router.use(requireAuth);

function getUserId(res: Response): string {
  return res.locals.userId as string;
}

function isValidInput(body: unknown): body is SubscriptionInput {
  if (!body || typeof body !== 'object') return false;
  const b = body as Record<string, unknown>;
  return (
    typeof b.service_name === 'string' &&
    b.service_name.length > 0 &&
    typeof b.price === 'number' &&
    !isNaN(b.price) &&
    BILLING_CYCLES.includes(String(b.billing_cycle) as (typeof BILLING_CYCLES)[number]) &&
    typeof b.start_date === 'string' &&
    typeof b.end_date === 'string' &&
    ['active', 'expired', 'cancelled'].includes(String(b.status ?? 'active')) &&
    (b.reminder_enabled === undefined || typeof b.reminder_enabled === 'boolean') &&
    (b.reminder_days_before === undefined ||
      (typeof b.reminder_days_before === 'number' &&
        Number.isInteger(b.reminder_days_before) &&
        b.reminder_days_before >= 1 &&
        b.reminder_days_before <= 30))
  );
}

// 查询当前用户的所有订阅
router.get('/', (req: Request, res: Response) => {
  const subscriptions = getSubscriptionsByUser(getUserId(res));
  res.json(subscriptions);
});

// 新增订阅
router.post('/', (req: Request, res: Response) => {
  if (!isValidInput(req.body)) {
    res.status(400).json({ message: 'Invalid subscription data' });
    return;
  }

  const subscription = createSubscription(getUserId(res), {
    ...req.body,
    status: req.body.status ?? 'active',
    auto_renew: req.body.auto_renew ?? true,
  });
  res.status(201).json(subscription);
});

// 更新订阅
router.put('/:id', (req: Request, res: Response) => {
  if (!isValidInput(req.body)) {
    res.status(400).json({ message: 'Invalid subscription data' });
    return;
  }

  const updated = updateSubscription(getUserId(res), req.params.id, req.body);
  if (!updated) {
    res.status(404).json({ message: 'Subscription not found' });
    return;
  }
  res.json(updated);
});

// 删除订阅
router.delete('/:id', (req: Request, res: Response) => {
  const deleted = deleteSubscription(getUserId(res), req.params.id);
  if (!deleted) {
    res.status(404).json({ message: 'Subscription not found' });
    return;
  }
  res.json({ success: true });
});

export default router;
