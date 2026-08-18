// Common Chinese subscription services
export const PRESET_SERVICES = [
  // Video / Entertainment
  { name: '哔哩哔哩大会员', category: 'Entertainment', price: 25, cycle: 'monthly', logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/b/b2/Bilibili_logo.svg/1200px-Bilibili_logo.svg.png' },
  { name: '爱奇艺黄金会员', category: 'Entertainment', price: 25, cycle: 'monthly', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/IQiyi_logo.svg/1200px-IQiyi_logo.svg.png' },
  { name: '腾讯视频VIP', category: 'Entertainment', price: 25, cycle: 'monthly', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Tencent_Video.svg/1200px-Tencent_Video.svg.png' },
  { name: '优酷视频VIP', category: 'Entertainment', price: 25, cycle: 'monthly', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/03/Youku_Logo.svg/1200px-Youku_Logo.svg.png' },
  { name: '芒果TV会员', category: 'Entertainment', price: 19, cycle: 'monthly', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/82/Mango_TV_logo.png/600px-Mango_TV_logo.png' },
  { name: 'Netflix', category: 'Entertainment', price: 90, cycle: 'monthly', logo: 'https://upload.wikimedia.org/wikipedia/commons/0/08/Netflix_2015_logo.svg' },
  { name: 'Disney+', category: 'Entertainment', price: 60, cycle: 'monthly', logo: 'https://upload.wikimedia.org/wikipedia/commons/3/3e/Disney%2B_logo.svg' },
  
  // Music
  { name: '网易云音乐黑胶VIP', category: 'Music', price: 18, cycle: 'monthly', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/Netease_Music_logo.svg/1200px-Netease_Music_logo.svg.png' },
  { name: 'QQ音乐绿钻豪华版', category: 'Music', price: 18, cycle: 'monthly', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/42/QQ_Music_logo.svg/1200px-QQ_Music_logo.svg.png' },
  { name: 'Apple Music', category: 'Music', price: 11, cycle: 'monthly', logo: 'https://upload.wikimedia.org/wikipedia/commons/2/2a/Apple_Music_logo.svg' },
  { name: 'Spotify', category: 'Music', price: 10, cycle: 'monthly', logo: 'https://upload.wikimedia.org/wikipedia/commons/1/19/Spotify_logo_without_text.svg' },
  
  // Shopping
  { name: '淘宝88VIP', category: 'Shopping', price: 88, cycle: 'yearly', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/37/Taobao_logo.svg/1200px-Taobao_logo.svg.png' },
  { name: '京东PLUS会员', category: 'Shopping', price: 99, cycle: 'yearly', logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/d/d2/JD.com_logo.svg/1200px-JD.com_logo.svg.png' },
  { name: '美团外卖会员', category: 'Shopping', price: 15, cycle: 'monthly', logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/7/75/Meituan_logo.svg/1200px-Meituan_logo.svg.png' },
  { name: '饿了么超级吃货卡', category: 'Shopping', price: 10, cycle: 'monthly', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Ele.me_logo.svg/1200px-Ele.me_logo.svg.png' },
  { name: '山姆会员', category: 'Shopping', price: 260, cycle: 'yearly', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/13/Sam%27s_Club.svg/1200px-Sam%27s_Club.svg.png' },
  { name: 'Costco会员', category: 'Shopping', price: 299, cycle: 'yearly', logo: 'https://upload.wikimedia.org/wikipedia/commons/5/59/Costco_Wholesale_logo_2010-10-26.svg' },
  
  // Productivity / Tools
  { name: '百度网盘SVIP', category: 'Utilities', price: 30, cycle: 'monthly', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/17/Baidu_Yun_logo.svg/1200px-Baidu_Yun_logo.svg.png' },
  { name: 'WPS会员', category: 'Productivity', price: 89, cycle: 'yearly', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/WPS_Office_Logo.svg/1200px-WPS_Office_Logo.svg.png' },
  { name: 'Notion', category: 'Productivity', price: 60, cycle: 'monthly', logo: 'https://upload.wikimedia.org/wikipedia/commons/4/45/Notion_app_logo.png' },
  { name: 'ChatGPT Plus', category: 'Productivity', price: 145, cycle: 'monthly', logo: 'https://upload.wikimedia.org/wikipedia/commons/0/04/ChatGPT_logo.svg' },
  { name: 'Midjourney', category: 'Productivity', price: 72, cycle: 'monthly', logo: 'https://upload.wikimedia.org/wikipedia/commons/e/ed/Midjourney_Emblem.png' },
  { name: 'Adobe Creative Cloud', category: 'Productivity', price: 200, cycle: 'monthly', logo: 'https://upload.wikimedia.org/wikipedia/commons/4/4f/Adobe_Creative_Cloud_rainbow_icon.svg' },
  
  // Social
  { name: '微博会员', category: 'Social', price: 15, cycle: 'monthly', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Sina_Weibo_logo.svg/1200px-Sina_Weibo_logo.svg.png' },
  { name: '知乎盐选会员', category: 'Social', price: 25, cycle: 'monthly', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2d/Zhihu_Logo_2019.svg/1200px-Zhihu_Logo_2019.svg.png' },
  { name: 'Twitter Blue', category: 'Social', price: 58, cycle: 'monthly', logo: 'https://upload.wikimedia.org/wikipedia/commons/6/6f/Logo_of_Twitter.svg' },
  { name: 'Telegram Premium', category: 'Social', price: 33, cycle: 'monthly', logo: 'https://upload.wikimedia.org/wikipedia/commons/8/82/Telegram_logo.svg' },
];

export const CATEGORIES = [
  'AI',
  'Entertainment',
  'Music',
  'Shopping',
  'Productivity',
  'Utilities',
  'Social',
  'Education',
  'Other'
];
