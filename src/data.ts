/**
 * Data model for the "Musk life as a K-line" terminal.
 *
 * The yearly OHLC series is *reconstructed*: it is anchored to the price
 * levels and turning points that are legible in the reference recording and
 * interpolated in log space in between. It is a narrative device, not real
 * market data — the piece itself says so in its footer.
 */

export type Candle = {
  year: number;
  open: number;
  high: number;
  low: number;
  close: number;
  up: boolean;
};

const START_YEAR = 1971;
const END_YEAR = 2026;

/** Closing level per year that the video states explicitly (or that the chart pins). */
const ANCHORS: Record<number, number> = {
  1971: 100.0,
  1976: 103.8,
  1981: 118.6,
  1983: 131.4,
  1986: 121.5,
  1988: 141.76,
  1992: 186.4,
  1995: 305.4,
  1997: 268.2,
  1999: 438.2,
  2001: 560.5,
  2002: 679.19,
  2004: 670.57,
  2006: 838.0,
  2008: 151.94,
  2010: 213.6,
  2012: 520.8,
  2014: 402.3,
  2015: 902.3,
  2017: 1180.4,
  2018: 1436.7,
  2019: 2033.6,
  2020: 2688.2,
  2021: 3211.4,
  2022: 2804.6,
  2023: 4062.0,
  2024: 5266.1,
  2025: 7557.61,
  2026: 8848.88,
};

const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};

const anchorYears = Object.keys(ANCHORS)
  .map(Number)
  .sort((a, b) => a - b);

/** Deterministic close series, log-interpolated between anchors. */
const closes: number[] = (() => {
  const out: number[] = [];
  for (let y = START_YEAR; y <= END_YEAR; y++) {
    const exact = ANCHORS[y];
    if (exact !== undefined) {
      out.push(exact);
      continue;
    }
    let i = 0;
    while (anchorYears[i + 1] < y) i++;
    const a = anchorYears[i];
    const b = anchorYears[i + 1] ?? a;
    const t = b === a ? 0 : (y - a) / (b - a);
    const log = Math.log(ANCHORS[a]) + (Math.log(ANCHORS[b] ?? ANCHORS[a]) - Math.log(ANCHORS[a])) * t;
    // keep the path organic without breaking the anchors
    const wiggle = 1 + (hash(y * 3.7) - 0.5) * 0.22 * Math.sin(Math.PI * t);
    out.push(Math.round(Math.exp(log) * wiggle * 100) / 100);
  }
  return out;
})();

export const candles: Candle[] = closes.map((close, i) => {
  const year = START_YEAR + i;
  const prev = i === 0 ? 100 : closes[i - 1];
  // small overnight gap so candles read as a continuous session, not a sawtooth
  const open = i === 0 ? 100 : Math.round(prev * (1 + (hash(year * 1.7) - 0.5) * 0.05) * 100) / 100;
  const hi = Math.max(open, close) * (1 + hash(year * 5.1) * 0.085);
  const lo = Math.min(open, close) * (1 - hash(year * 9.3) * 0.085);
  return {
    year,
    open: i === 0 ? 100 : open,
    close,
    high: Math.round(hi * 100) / 100,
    low: Math.round(lo * 100) / 100,
    up: close >= open,
  };
});

export const indexOfYear = (y: number) => candles.findIndex((c) => c.year === y);

export const ma = (n: number, upto: number) => {
  const from = Math.max(0, upto - n + 1);
  const slice = candles.slice(from, upto + 1);
  return slice.reduce((s, c) => s + c.close, 0) / slice.length;
};

export const fmt = (v: number) =>
  v >= 1000
    ? v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : v.toFixed(2);

export const fmtInt = (v: number) => Math.round(v).toLocaleString('en-US');

export type Stage = {
  name: string;
  from: number;
  /** index into candles array, inclusive */
  upto: number;
};

export const stages: Stage[] = [
  { name: '求学', from: 1971, upto: indexOfYear(1994) },
  { name: '硅谷', from: 1995, upto: indexOfYear(2001) },
  { name: '豪赌', from: 2002, upto: indexOfYear(2009) },
  { name: '突围', from: 2010, upto: indexOfYear(2019) },
  { name: '首富', from: 2020, upto: indexOfYear(2025) },
  { name: '星舰', from: 2026, upto: indexOfYear(2026) },
];

export const stageIndexForYear = (y: number) => {
  let idx = 0;
  stages.forEach((s, i) => {
    if (y >= s.from) idx = i;
  });
  return idx;
};

export type Beat = {
  year: number;
  age: number;
  ageUnit: string;
  tagline: string;
  identity: string;
  identitySuffix: string;
  /** seconds this beat is on screen */
  dur: number;
  events: { year: number; title: string; desc: string }[];
  callout?: { title: string; desc: string; anchor: number };
};

export const beats: Beat[] = [
  {
    year: 1971,
    age: 0,
    ageUnit: '岁',
    tagline: '比勒陀利亚敲钟',
    identity: '新生儿',
    identitySuffix: '埃隆·马斯克',
    dur: 6.6,
    events: [
      { year: 1971, title: '比勒陀利亚开盘', desc: '生于工程师与模特之家，发行价 100.00' },
      { year: 1971, title: '上市首日', desc: '开盘 100.00，全天零波动，无人问津' },
      { year: 1971, title: '初始股本', desc: '一个孩子，一本百科全书，一台旧电脑的伏笔' },
      { year: 1971, title: '做市商', desc: '母亲梅耶兼任经纪与模特，家庭现金流紧张' },
    ],
  },
  {
    year: 1981,
    age: 10,
    ageUnit: '岁',
    tagline: '接触个人电脑',
    identity: '南非极客少年',
    identitySuffix: '埃隆·马斯克',
    dur: 6.0,
    events: [
      { year: 1981, title: '三天啃完编程手册', desc: '购入首台电脑 VIC-20，彻夜自学编程' },
      { year: 1971, title: '比勒陀利亚开盘', desc: '生于工程师与模特之家，发行价 100.00' },
      { year: 1979, title: '父母离异', desc: '跟随父亲生活，校园与家庭双重压力' },
      { year: 1981, title: '第一行代码', desc: 'BASIC 上手，开始写自己的小游戏' },
    ],
    callout: { title: '三天啃完编程手册', desc: '购入首台电脑 VIC-20，彻夜自学编程', anchor: 1981 },
  },
  {
    year: 1983,
    age: 12,
    ageUnit: '岁',
    tagline: '商业初试啼声',
    identity: '南非极客少年',
    identitySuffix: '埃隆·马斯克',
    dur: 6.0,
    events: [
      { year: 1983, title: '售出太空游戏 Blastar', desc: '卖出人生首份源码，赚得 $500 营收' },
      { year: 1981, title: '三天啃完编程手册', desc: '购入首台电脑 VIC-20，彻夜自学编程' },
      { year: 1983, title: '第一次变现', desc: '代码第一次换到现金，商业嗅觉觉醒' },
      { year: 1971, title: '比勒陀利亚开盘', desc: '生于工程师与模特之家，发行价 100.00' },
    ],
    callout: { title: '售出太空游戏 Blastar', desc: '卖出人生首份源码，赚得 $500 营收', anchor: 1983 },
  },
  {
    year: 1988,
    age: 17,
    ageUnit: '岁',
    tagline: '至暗校园重伤',
    identity: '南非极客少年',
    identitySuffix: '埃隆·马斯克',
    dur: 6.2,
    events: [
      { year: 1988, title: '校园霸凌重伤住院', desc: '被推下楼梯殴打昏迷， ICU 抢救与毁容修复' },
      { year: 1983, title: '售出太空游戏 Blastar', desc: '卖出人生首份源码，赚得 $500 营收' },
      { year: 1988, title: '申请护照', desc: '决意离开南非，目标北美' },
      { year: 1981, title: '三天啃完编程手册', desc: '购入首台电脑 VIC-20，彻夜自学编程' },
    ],
    callout: { title: '校园霸凌重伤住院', desc: '被推下楼梯殴打昏迷，ICU 抢救与毁容修复', anchor: 1988 },
  },
  {
    year: 1995,
    age: 24,
    ageUnit: '岁',
    tagline: '辍学闯进硅谷',
    identity: 'Zip2 创始人',
    identitySuffix: '埃隆·马斯克',
    dur: 6.0,
    events: [
      { year: 1995, title: '创办 Zip2', desc: '斯坦福两天即退学，与弟弟租办公室写代码' },
      { year: 1995, title: '睡在办公室地板', desc: '白天销售夜里编程，洗澡去 YMCA' },
      { year: 1988, title: '校园霸凌重伤住院', desc: '被推下楼梯殴打昏迷，ICU 抢救与毁容修复' },
      { year: 1983, title: '售出太空游戏 Blastar', desc: '卖出人生首份源码，赚得 $500 营收' },
    ],
    callout: { title: '创办 Zip2', desc: '斯坦福两天即退学，与弟弟租办公室写代码', anchor: 1995 },
  },
  {
    year: 1999,
    age: 28,
    ageUnit: '岁',
    tagline: '押上全部身家',
    identity: 'X.com 创始人',
    identitySuffix: '埃隆·马斯克',
    dur: 6.0,
    events: [
      { year: 1999, title: '创办 X.com 合并 PayPal', desc: '押上全部身家再创业，掀起电子支付革命' },
      { year: 1999, title: 'Zip2 套现 3.07 亿', desc: '被康柏收购，第一次拿到船票' },
      { year: 2000, title: '蜜月遭罢免', desc: '航班途中被董事会夺权，恶性疟疾险丧命' },
      { year: 1995, title: '创办 Zip2', desc: '斯坦福两天即退学，与弟弟租办公室写代码' },
    ],
    callout: { title: '创立 X.com 合并 PayPal', desc: '押上全部身家再创业，掀起电子支付革命', anchor: 1999 },
  },
  {
    year: 2002,
    age: 31,
    ageUnit: '岁',
    tagline: '向太空孤注一掷',
    identity: 'SpaceX 首席工程师',
    identitySuffix: '埃隆·马斯克',
    dur: 6.8,
    events: [
      { year: 2002, title: '创立 SpaceX 剑指火星', desc: '赴俄买火箭遭嘲讽，飞机上自研火箭成本表' },
      { year: 2002, title: 'eBay $15 亿收购 PayPal', desc: '税后净得 $1.8 亿美金，全部梭哈造火箭' },
      { year: 2000, title: '蜜月遭罢免 + 恶性疟疾', desc: '航班途中被董事会夺权，染恶性疟疾险丧命' },
      { year: 1999, title: '创办 X.com 合并 PayPal', desc: '押上全部身家再创业，掀起电子支付革命' },
    ],
    callout: { title: '创立 SpaceX 剑指火星', desc: '赴俄买火箭遭嘲讽，飞机上自研火箭成本表', anchor: 2002 },
  },
  {
    year: 2004,
    age: 33,
    ageUnit: '岁',
    tagline: '双线作战硬科技',
    identity: 'Tesla 董事长',
    identitySuffix: '埃隆·马斯克',
    dur: 6.4,
    events: [
      { year: 2004, title: '领投 Tesla 出任董事长', desc: '投资 $650 万入主特斯拉，开启电动车路线' },
      { year: 2002, title: '创立 SpaceX 剑指火星', desc: '赴俄买火箭遭嘲讽，飞机上自研火箭成本表' },
      { year: 2006, title: '首枚火箭升空失败', desc: '猎鹰 1 号首飞炸成烟花，账上只够再试一次' },
      { year: 2004, title: '同时打两场仗', desc: '火箭与汽车双线烧钱，睡工厂赶工期' },
    ],
    callout: { title: '领投 Tesla 出任董事长', desc: '投资 $650 万入主特斯拉，开启电动车路线', anchor: 2004 },
  },
  {
    year: 2008,
    age: 37,
    ageUnit: '岁',
    tagline: '三次发射全败',
    identity: '破产边缘的赌徒',
    identitySuffix: '埃隆·马斯克',
    dur: 7.4,
    events: [
      { year: 2008, title: '三次发射失败 · 资金见底', desc: '第四次是最后一次，圣诞节前必须成功' },
      { year: 2008, title: 'Tesla 濒临破产', desc: '金融危机叠加产能困境，靠借款续命' },
      { year: 2008, title: '猎鹰 1 号第四次成功', desc: '首枚私营液体火箭入轨，拿下 NASA 合同' },
      { year: 2006, title: '首枚火箭升空失败', desc: '猎鹰 1 号首飞炸成烟花，账上只够再试一次' },
    ],
    callout: { title: '绝境中的第四次发射', desc: '账上只够一次，成功即活，失败即清算', anchor: 2008 },
  },
  {
    year: 2012,
    age: 41,
    ageUnit: '岁',
    tagline: 'Model S 量产交付',
    identity: '电动车颠覆者',
    identitySuffix: '埃隆·马斯克',
    dur: 6.0,
    events: [
      { year: 2012, title: 'Model S 交付', desc: '首款豪华电动轿车量产，行业开始改口' },
      { year: 2010, title: 'Tesla 登陆纳斯达克', desc: 'IPO 募资 2.26 亿美元，成为当时唯一上市车企新秀' },
      { year: 2012, title: '超级充电网络', desc: '自建补能体系，把焦虑变成护城河' },
      { year: 2008, title: '三次发射失败 · 资金见底', desc: '第四次是最后一次，圣诞节前必须成功' },
    ],
    callout: { title: 'Model S 正式交付', desc: '首款豪华电动轿车量产，行业开始改口', anchor: 2012 },
  },
  {
    year: 2015,
    age: 44,
    ageUnit: '岁',
    tagline: '火箭第一次回家',
    identity: '可回收火箭之父',
    identitySuffix: '埃隆·马斯克',
    dur: 6.0,
    events: [
      { year: 2015, title: '猎鹰 9 号首次陆地回收', desc: '一级火箭垂直着陆，发射成本被重写' },
      { year: 2015, title: '星链计划公布', desc: '上万颗卫星组网，把带宽搬到近地轨道' },
      { year: 2012, title: 'Model S 交付', desc: '首款豪华电动轿车量产，行业开始改口' },
      { year: 2010, title: 'Tesla 登陆纳斯达克', desc: 'IPO 募资 2.26 亿美元' },
    ],
    callout: { title: '猎鹰 9 号首次陆地回收', desc: '一级火箭垂直着陆，发射成本被重写', anchor: 2015 },
  },
  {
    year: 2018,
    age: 47,
    ageUnit: '岁',
    tagline: '产能地狱与私有化风波',
    identity: '睡工厂的 CEO',
    identitySuffix: '埃隆·马斯克',
    dur: 6.0,
    events: [
      { year: 2018, title: 'Model 3 产能地狱', desc: '帐篷产线昼夜不停，周产 5000 辆生死线' },
      { year: 2018, title: '私有化推文风波', desc: '一条推文招来 SEC 诉讼，卸任董事长' },
      { year: 2018, title: '上海工厂签约', desc: '独资落地临港，为下一次翻身埋下伏笔' },
      { year: 2015, title: '猎鹰 9 号首次陆地回收', desc: '一级火箭垂直着陆，发射成本被重写' },
    ],
    callout: { title: 'Model 3 产能地狱', desc: '帐篷产线昼夜不停，周产 5000 辆生死线', anchor: 2018 },
  },
  {
    year: 2019,
    age: 48,
    ageUnit: '岁',
    tagline: '东方奇迹逆转乾坤',
    identity: '全球电动化领军者',
    identitySuffix: '埃隆·马斯克',
    dur: 7.2,
    events: [
      { year: 2019, title: '上海超级工厂当年建成投产', desc: '中国速度刷新产能爬坡，股价从谷底起飞' },
      { year: 2019, title: 'Model 3 国产交付', desc: '价格下探，订单排到半年之后' },
      { year: 2018, title: 'Model 3 产能地狱', desc: '帐篷产线昼夜不停，周产 5000 辆生死线' },
      { year: 2018, title: '私有化推文风波', desc: '一条推文招来 SEC 诉讼，卸任董事长' },
    ],
    callout: { title: '上海超级工厂当年建成投产', desc: '中国速度刷新产能爬坡，股价从谷底起飞', anchor: 2019 },
  },
  {
    year: 2021,
    age: 50,
    ageUnit: '岁',
    tagline: '登顶全球首富',
    identity: '世界首富',
    identitySuffix: '埃隆·马斯克',
    dur: 6.2,
    events: [
      { year: 2021, title: '登顶全球首富', desc: 'Tesla 市值破万亿，个人身家越过 3000 亿美元' },
      { year: 2020, title: '纳入标普 500', desc: '年度涨幅 743%，空头集体投降' },
      { year: 2021, title: '星舰首次高空试飞', desc: 'SN8 翻滚着陆，失败也是数据' },
      { year: 2019, title: '上海超级工厂当年建成投产', desc: '中国速度刷新产能爬坡' },
    ],
    callout: { title: '登顶全球首富', desc: 'Tesla 市值破万亿，个人身家越过 3000 亿美元', anchor: 2021 },
  },
  {
    year: 2022,
    age: 51,
    ageUnit: '岁',
    tagline: '$440 亿买下推特',
    identity: '社交平台新主人',
    identitySuffix: '埃隆·马斯克',
    dur: 6.0,
    events: [
      { year: 2022, title: '$440 亿收购 Twitter', desc: '私有化退市，改名 X，裁员八成' },
      { year: 2022, title: 'Tesla 高位回撤', desc: '加息周期叠加减持，市值腰斩' },
      { year: 2021, title: '登顶全球首富', desc: 'Tesla 市值破万亿，个人身家越过 3000 亿美元' },
      { year: 2020, title: '纳入标普 500', desc: '年度涨幅 743%，空头集体投降' },
    ],
    callout: { title: '$440 亿收购 Twitter', desc: '私有化退市，改名 X，裁员八成', anchor: 2022 },
  },
  {
    year: 2024,
    age: 53,
    ageUnit: '岁',
    tagline: 'xAI 与星舰双线推进',
    identity: 'AI 与火箭的并行者',
    identitySuffix: '埃隆·马斯克',
    dur: 6.0,
    events: [
      { year: 2024, title: '创立 xAI · 十万卡集群', desc: '四个月建成 Colossus，Grok 追进第一梯队' },
      { year: 2024, title: '星舰第五次试飞', desc: '机械臂“筷子”夹住返回的超重型助推器' },
      { year: 2023, title: '星舰首飞空中解体', desc: '33 台发动机并联，失败被当作迭代' },
      { year: 2022, title: '$440 亿收购 Twitter', desc: '私有化退市，改名 X，裁员八成' },
    ],
    callout: { title: 'xAI 十万卡集群建成', desc: '四个月建成 Colossus，Grok 追进第一梯队', anchor: 2024 },
  },
  {
    year: 2025,
    age: 54,
    ageUnit: '岁',
    tagline: '华盛顿风暴巨震',
    identity: '重返车间的总工程师',
    identitySuffix: '埃隆·马斯克',
    dur: 7.0,
    events: [
      { year: 2025, title: '政府风暴巨震 · 抽身回归一线', desc: 'DOGE 风波引发品牌震荡，随后抽身重返发射台' },
      { year: 2025, title: '星舰五飞「筷子夹火箭」成功', desc: '机械臂回收超重型助推器，复刻能力成型' },
      { year: 2024, title: '创立 xAI · 十万卡集群', desc: '四个月建成 Colossus，Grok 追进第一梯队' },
      { year: 2024, title: '星舰第五次试飞', desc: '机械臂夹住返回的超重型助推器' },
    ],
    callout: { title: '政府风暴巨震 · 抽身回归一线', desc: 'DOGE 风波引发品牌震荡，随后抽身重返发射台', anchor: 2025 },
  },
  {
    year: 2026,
    age: 55,
    ageUnit: '岁',
    tagline: '史诗主升 · 跨行星纪元',
    identity: '跨行星物种推手',
    identitySuffix: '埃隆·马斯克',
    dur: 7.6,
    events: [
      { year: 2026, title: '星舰载人绕月计划推进', desc: '全复用体系跑通，运力成本再降一个量级' },
      { year: 2026, title: 'Optimus 进入量产', desc: '人形机器人下线，制造业叙事改写' },
      { year: 2025, title: '政府风暴巨震 · 抽身回归一线', desc: 'DOGE 风波引发品牌震荡，随后抽身回归' },
      { year: 2025, title: '星舰五飞「筷子夹火箭」成功', desc: '机械臂回收超重型助推器' },
    ],
    callout: { title: '星舰载人绕月计划推进', desc: '全复用体系跑通，运力成本再降一个量级', anchor: 2026 },
  },
];

export const stageLabel = (i: number) => `${['求学', '硅谷', '豪赌', '突围', '首富', '星舰'][i]}阶段`;