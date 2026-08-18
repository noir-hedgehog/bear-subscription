/**
 * 🐻 BearSubscription — 本地数据种子脚本（无需 Supabase，无需联网）
 *
 * 功能：
 *   1. 创建预览账号 test@example.com / password123（bcrypt 哈希，与本地认证一致）
 *   2. 为预览账号写入 8 条演示订阅（日期相对当前时间动态生成）
 *
 * 用法：npm run db:seed
 * 说明：幂等 —— 已存在的用户/订阅不会重复创建。
 */
import bcrypt from 'bcryptjs';
import { findUserByEmail, createUser } from '../api/utils/db.js';
import {
  getSubscriptionsByUser,
  createSubscription,
  SubscriptionInput,
} from '../api/utils/subscriptionDb.js';

const PREVIEW_USER = {
  email: 'test@example.com',
  password: 'password123',
  name: 'Test User',
};

function addMonths(date: Date, months: number): string {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d.toISOString().split('T')[0];
}

function addDays(date: Date, days: number): string {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

const LOGOS: Record<string, string> = {
  '哔哩哔哩大会员': 'https://upload.wikimedia.org/wikipedia/en/thumb/b/b2/Bilibili_logo.svg/1200px-Bilibili_logo.svg.png',
  'Netflix': 'https://upload.wikimedia.org/wikipedia/commons/0/08/Netflix_2015_logo.svg',
  '网易云音乐黑胶VIP': 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/Netease_Music_logo.svg/1200px-Netease_Music_logo.svg.png',
  '京东PLUS会员': 'https://upload.wikimedia.org/wikipedia/en/thumb/d/d2/JD.com_logo.svg/1200px-JD.com_logo.svg.png',
  '淘宝88VIP': 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/37/Taobao_logo.svg/1200px-Taobao_logo.svg.png',
  'Spotify': 'https://upload.wikimedia.org/wikipedia/commons/1/19/Spotify_logo_without_text.svg',
  '百度网盘SVIP': 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/17/Baidu_Yun_logo.svg/1200px-Baidu_Yun_logo.svg.png',
  'Apple Music': 'https://upload.wikimedia.org/wikipedia/commons/2/2a/Apple_Music_logo.svg',
};

function buildDemoSubscriptions(now: Date): SubscriptionInput[] {
  return [
    { service_name: '哔哩哔哩大会员', service_logo: LOGOS['哔哩哔哩大会员'], price: 25, billing_cycle: 'monthly', start_date: addMonths(now, -2), end_date: addMonths(now, 1), auto_renew: true, category: 'Entertainment', roi_score: 4.6, status: 'active' },
    { service_name: 'Netflix', service_logo: LOGOS['Netflix'], price: 90, billing_cycle: 'monthly', start_date: addMonths(now, -5), end_date: addMonths(now, 1), auto_renew: true, category: 'Entertainment', roi_score: 3.2, status: 'active' },
    { service_name: '网易云音乐黑胶VIP', service_logo: LOGOS['网易云音乐黑胶VIP'], price: 18, billing_cycle: 'monthly', start_date: addMonths(now, -4), end_date: addMonths(now, -1), auto_renew: false, category: 'Music', roi_score: 3.8, status: 'expired' },
    { service_name: '京东PLUS会员', service_logo: LOGOS['京东PLUS会员'], price: 99, billing_cycle: 'yearly', start_date: addMonths(now, -7), end_date: addMonths(now, 5), auto_renew: true, category: 'Shopping', roi_score: 4.1, status: 'active' },
    { service_name: '淘宝88VIP', service_logo: LOGOS['淘宝88VIP'], price: 88, billing_cycle: 'yearly', start_date: addMonths(now, -0), end_date: addMonths(now, 12), auto_renew: true, category: 'Shopping', roi_score: 5.0, status: 'active' },
    { service_name: 'Spotify', service_logo: LOGOS['Spotify'], price: 10, billing_cycle: 'monthly', start_date: addMonths(now, -2), end_date: addMonths(now, -1), auto_renew: false, category: 'Music', roi_score: 2.9, status: 'cancelled' },
    { service_name: '百度网盘SVIP', service_logo: LOGOS['百度网盘SVIP'], price: 30, billing_cycle: 'monthly', start_date: addMonths(now, -1), end_date: addMonths(now, 1), auto_renew: true, category: 'Utilities', roi_score: 4.4, status: 'active' },
    { service_name: 'Apple Music', service_logo: LOGOS['Apple Music'], price: 11, billing_cycle: 'monthly', start_date: addMonths(now, -2), end_date: addDays(now, 7), auto_renew: true, category: 'Music', roi_score: 3.5, status: 'active' },
  ];
}

async function seedUser(): Promise<string | null> {
  const existing = findUserByEmail(PREVIEW_USER.email);
  if (existing) {
    console.log(`ℹ️  预览账号已存在: ${PREVIEW_USER.email} (id: ${existing.id})`);
    return existing.id;
  }

  const salt = await bcrypt.genSalt(10);
  const password_hash = await bcrypt.hash(PREVIEW_USER.password, salt);
  const user = {
    id: crypto.randomUUID(),
    email: PREVIEW_USER.email,
    password_hash,
    name: PREVIEW_USER.name,
    created_at: new Date().toISOString(),
  };
  createUser(user);
  console.log(`✅ 预览账号已创建: ${PREVIEW_USER.email} / ${PREVIEW_USER.password}`);
  return user.id;
}

async function seedSubscriptions(userId: string): Promise<void> {
  const existing = getSubscriptionsByUser(userId);
  const existingNames = new Set(existing.map((s) => s.service_name));
  const demos = buildDemoSubscriptions(new Date());
  const toInsert = demos.filter((d) => !existingNames.has(d.service_name));

  if (toInsert.length === 0) {
    console.log(`ℹ️  预览账号已有 ${existing.length} 条订阅，跳过`);
    return;
  }

  for (const demo of toInsert) {
    createSubscription(userId, demo);
  }
  console.log(`✅ 演示订阅新增 ${toInsert.length} 条（共 ${existing.length + toInsert.length} 条）`);
}

async function main() {
  console.log('🐻 BearSubscription 本地数据初始化开始...\n');

  const userId = await seedUser();
  if (!userId) {
    console.error('❌ 创建预览账号失败');
    process.exit(1);
  }

  await seedSubscriptions(userId);

  console.log('\n🎉 初始化完成！');
  console.log('   预览账号: test@example.com / password123');
  console.log('   启动服务后访问 http://localhost:5173 即可登录');
}

main().catch((err) => {
  console.error('初始化异常:', err);
  process.exit(1);
});
