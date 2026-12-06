// 工具数据 —— 按原站 57cha.com 的分类整理的常用工具
// 链接统一指向原站首页；如需指向具体工具页，把 url 换成对应地址即可
const CATEGORIES = [
  { id: 'all', name: '全部工具' },
  { id: 'life', name: '生活查询' },
  { id: 'study', name: '学习文化' },
  { id: 'web', name: '站长工具' },
  { id: 'calc', name: '实用计算' },
  { id: 'time', name: '日期时间' },
  { id: 'fun', name: '趣味工具' }
];

const SITE = 'https://www.57cha.com/';

const TOOLS = [
  // 生活查询
  { name: 'IP 地址查询', cat: 'life', icon: '🌐', desc: '查询本机或指定 IP 的地理位置与运营商信息', url: SITE },
  { name: '手机号归属地', cat: 'life', icon: '📱', desc: '查询手机号码的归属地区与运营商', url: SITE },
  { name: '身份证查询', cat: 'life', icon: '🪪', desc: '身份证号归属地、校验与生日提取', url: SITE },
  { name: '邮编区号查询', cat: 'life', icon: '📮', desc: '全国邮政编码与长途电话区号查询', url: SITE },
  { name: '快递查询', cat: 'life', icon: '📦', desc: '输入单号查询包裹物流轨迹', url: SITE },
  { name: '货币汇率', cat: 'life', icon: '💱', desc: '各国货币实时汇率换算', url: SITE },
  { name: '天气预报', cat: 'life', icon: '🌤️', desc: '全国城市实时天气与空气质量', url: SITE },
  { name: '常用电话号码', cat: 'life', icon: '☎️', desc: '银行、快递、政务等常用客服电话', url: SITE },
  { name: '车牌简称', cat: 'life', icon: '🚗', desc: '全国各省车牌简称对照表', url: SITE },
  { name: '经纬度查询', cat: 'life', icon: '📍', desc: '坐标拾取与经纬度地址互查', url: SITE },

  // 学习文化
  { name: '成语词典', cat: 'study', icon: '📖', desc: '成语释义、出处与造句查询', url: SITE },
  { name: '歇后语大全', cat: 'study', icon: '🗣️', desc: '常见歇后语及释义', url: SITE },
  { name: '在线翻译', cat: 'study', icon: '🌍', desc: '多语言互译工具', url: SITE },
  { name: '唐诗三百首', cat: 'study', icon: '📜', desc: '唐诗全集在线阅读与赏析', url: SITE },
  { name: '宋词三百首', cat: 'study', icon: '📃', desc: '宋词全集在线阅读与评析', url: SITE },
  { name: '三字经', cat: 'study', icon: '📚', desc: '三字经全文、注释与译文', url: SITE },
  { name: '百家姓', cat: 'study', icon: '👨‍👩‍👧', desc: '百家姓全文与姓氏故事', url: SITE },
  { name: '弟子规', cat: 'study', icon: '📕', desc: '弟子规全文与含义解读', url: SITE },
  { name: '千字文', cat: 'study', icon: '📗', desc: '千字文全文与朗诵', url: SITE },
  { name: '四大名著', cat: 'study', icon: '📔', desc: '四大名著在线免费阅读', url: SITE },
  { name: '亲戚关系计算', cat: 'study', icon: '👪', desc: '输入称谓计算亲戚关系', url: SITE },

  // 站长工具
  { name: '网站收录查询', cat: 'web', icon: '🔍', desc: '查询网站在搜索引擎的收录情况', url: SITE },
  { name: 'Alexa 排名查询', cat: 'web', icon: '📊', desc: '查询网站流量排名', url: SITE },
  { name: 'PageRank 查询', cat: 'web', icon: '📈', desc: '查询网页 PR 值', url: SITE },
  { name: '域名信息查询', cat: 'web', icon: '🔎', desc: 'Whois 域名注册信息查询', url: SITE },
  { name: '友情链接检测', cat: 'web', icon: '🔗', desc: '检测友链是否有效、是否带 nofollow', url: SITE },

  // 实用计算
  { name: '科学计算器', cat: 'calc', icon: '🧮', desc: '支持三角函数、对数等科学运算', url: SITE },
  { name: '提前还款计算器', cat: 'calc', icon: '🏠', desc: '房贷提前还款方案与利息对比', url: SITE },
  { name: '车贷计算器', cat: 'calc', icon: '🚙', desc: '汽车按揭月供与总利息计算', url: SITE },
  { name: '日期差计算器', cat: 'calc', icon: '📅', desc: '计算两个日期之间相隔天数', url: SITE },
  { name: '重量单位换算', cat: 'calc', icon: '⚖️', desc: '吨、千克、斤、公斤等单位互转', url: SITE },
  { name: '华氏度转摄氏度', cat: 'calc', icon: '🌡️', desc: '摄氏、华氏、开氏温度换算', url: SITE },
  { name: '二进制运算', cat: 'calc', icon: '💻', desc: '二进制加减乘除与按位运算', url: SITE },
  { name: '身价计算器', cat: 'calc', icon: '💰', desc: '趣味计算你的身价值', url: SITE },
  { name: '纸张尺寸', cat: 'calc', icon: '📄', desc: 'A4、A3 等纸张尺寸对照表', url: SITE },
  { name: '空调耗电量', cat: 'calc', icon: '❄️', desc: '估算空调用电量与电费', url: SITE },
  { name: '利息计算器', cat: 'calc', icon: '💹', desc: '存款贷款利息计算', url: SITE },
  { name: '点到直线距离', cat: 'calc', icon: '📐', desc: '坐标点到直线的距离计算', url: SITE },

  // 日期时间
  { name: '北京时间', cat: 'time', icon: '🕐', desc: '标准北京时间在线校准', url: SITE },
  { name: '万年历', cat: 'time', icon: '🗓️', desc: '万年历黄道吉日查询', url: SITE },
  { name: '黄历', cat: 'time', icon: '🎋', desc: '今日老黄历与宜忌查询', url: SITE },
  { name: '公历转农历', cat: 'time', icon: '🏮', desc: '公历农历日期互转', url: SITE },
  { name: '中考倒计时', cat: 'time', icon: '🎓', desc: '距离中考还有多少天', url: SITE },
  { name: '预产期计算器', cat: 'time', icon: '🤰', desc: '根据末次月经推算预产期', url: SITE },

  // 趣味工具
  { name: '周公解梦', cat: 'fun', icon: '💭', desc: '梦境含义查询与解读', url: SITE },
  { name: '观音灵签', cat: 'fun', icon: '🙏', desc: '在线抽签解签', url: SITE },
  { name: '今天吃什么', cat: 'fun', icon: '🍜', desc: '选择困难症的随机美食推荐', url: SITE },
  { name: '反应速度测试', cat: 'fun', icon: '⚡', desc: '测试你的瞬间反应时间', url: SITE },
  { name: '列车时刻表', cat: 'fun', icon: '🚄', desc: '全国火车高铁时刻表查询', url: SITE },
  { name: '机场三字码', cat: 'fun', icon: '✈️', desc: '全球机场三四字码查询', url: SITE },
  { name: '港口查询', cat: 'fun', icon: '⚓', desc: '全球港口与航线代码查询', url: SITE }
];

const grid = document.getElementById('grid');
const tabs = document.getElementById('tabs');
const searchInput = document.getElementById('search');
const empty = document.getElementById('empty');
const resultCount = document.getElementById('result-count');

let activeCat = 'all';
let keyword = '';

function catName(id) {
  const c = CATEGORIES.find(x => x.id === id);
  return c ? c.name : '';
}

function renderTabs() {
  tabs.innerHTML = CATEGORIES.map(c =>
    `<button class="tab${c.id === activeCat ? ' active' : ''}" data-cat="${c.id}">${c.name}</button>`
  ).join('');

  tabs.querySelectorAll('.tab').forEach(btn => {
    btn.addEventListener('click', () => {
      activeCat = btn.dataset.cat;
      renderTabs();
      render();
    });
  });
}

function render() {
  const list = TOOLS.filter(t => {
    const matchCat = activeCat === 'all' || t.cat === activeCat;
    const kw = keyword.trim().toLowerCase();
    const matchKw = !kw || t.name.toLowerCase().includes(kw) || t.desc.toLowerCase().includes(kw);
    return matchCat && matchKw;
  });

  grid.innerHTML = list.map(t => `
    <a class="card" href="${t.url}" target="_blank" rel="noopener noreferrer">
      <div class="card-top">
        <div class="card-icon">${t.icon}</div>
        <div class="card-name">${t.name}</div>
      </div>
      <div class="card-desc">${t.desc}</div>
      <div class="card-foot">
        <span class="tag">${catName(t.cat)}</span>
        <span class="arrow">→</span>
      </div>
    </a>
  `).join('');

  empty.hidden = list.length > 0;
  resultCount.textContent = `共 ${list.length} 个工具`;
}

searchInput.addEventListener('input', e => {
  keyword = e.target.value;
  render();
});

document.getElementById('stat-tools').textContent = TOOLS.length;
renderTabs();
render();
