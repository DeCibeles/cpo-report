import axios from 'axios';

// 东方财富API基础URL
const EASTMONEY_API = 'https://push2.eastmoney.com/api/qt';

// 简单的内存缓存
const cache: Map<string, { data: any; expireAt: number }> = new Map();

function getCached<T>(key: string): T | null {
  const entry = cache.get(key);
  if (entry && Date.now() < entry.expireAt) {
    return entry.data as T;
  }
  cache.delete(key);
  return null;
}

function setCache(key: string, data: any, ttlMs: number): void {
  cache.set(key, { data, expireAt: Date.now() + ttlMs });
}

// CPO概念核心成分股列表
const CPO_STOCK_LIST = [
  { code: '300308', name: '中际旭创' },
  { code: '300502', name: '新易盛' },
  { code: '300394', name: '天孚通信' },
  { code: '002281', name: '光迅科技' },
  { code: '000988', name: '华工科技' },
  { code: '688498', name: '源杰科技' },
  { code: '301205', name: '联特科技' },
  { code: '688205', name: '德科立' },
  { code: '603083', name: '剑桥科技' },
  { code: '601869', name: '长飞光纤' },
  { code: '300570', name: '太辰光' },
  { code: '688195', name: '腾景科技' },
  { code: '300548', name: '博创科技' },
  { code: '300620', name: '光库科技' },
  { code: '688313', name: '仕佳光子' },
  { code: '600105', name: '永鼎股份' },
  { code: '688662', name: '富信科技' },
  { code: '300757', name: '罗博特科' },
];

/**
 * 获取CPO板块成分股列表及实时行情
 * 通过东方财富批量行情接口获取所有CPO概念股的实时数据
 */
export async function getCPOStocks() {
  const cacheKey = 'cpo_stocks';
  const cached = getCached<any[]>(cacheKey);
  if (cached) return cached;

  try {
    // 构建批量查询的 secids 参数
    const secids = CPO_STOCK_LIST.map((s) => {
      const market = s.code.startsWith('6') ? '1' : '0';
      return `${market}.${s.code}`;
    }).join(',');

    const response = await axios.get(`${EASTMONEY_API}/ulist.np/get`, {
      params: {
        secids: secids,
        ut: 'bd1d9ddb04089700cf9c27f6f7426281',
        fltt: 2,
        fields: 'f2,f3,f4,f5,f6,f7,f8,f9,f12,f14,f15,f16,f17,f18,f20,f21,f23,f24,f25',
        _: Date.now(),
      },
      headers: {
        'Referer': 'https://quote.eastmoney.com/',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });

    const rawStocks = response.data?.data?.diff || [];

    // 如果批量查询成功，使用实时数据
    if (rawStocks.length > 0) {
      const stocks = rawStocks.map((item: any) => ({
        code: item.f12,
        name: item.f14,
        price: item.f2 || 0,
        changePercent: item.f3 || 0,
        changeAmount: item.f4 || 0,
        volume: item.f5 || 0,
        amount: item.f6 || 0,
        amplitude: item.f7 || 0,
        turnoverRate: item.f8 || 0,
        pe: item.f9 || 0,
        high: item.f15 || 0,
        low: item.f16 || 0,
        open: item.f17 || 0,
        preClose: item.f18 || 0,
        totalMarketCap: item.f20 || 0,
        circulatingCap: item.f21 || 0,
        pb: item.f23 || 0,
        change60d: item.f24 || 0,
        changeYtd: item.f25 || 0,
      }));

      // 按涨跌幅排序
      stocks.sort((a: any, b: any) => b.changePercent - a.changePercent);

      // 缓存30秒（实时数据需要更频繁更新）
      setCache(cacheKey, stocks, 30 * 1000);
      return stocks;
    }

    // 如果批量查询无结果，逐个查询
    return await getCPOStocksIndividually();
  } catch (error) {
    console.error('批量获取CPO行情失败，尝试逐个获取:', error);
    return await getCPOStocksIndividually();
  }
}

/**
 * 逐个获取CPO概念股行情（备用方案）
 */
async function getCPOStocksIndividually() {
  const cacheKey = 'cpo_stocks_individual';
  const cached = getCached<any[]>(cacheKey);
  if (cached) return cached;

  const results: any[] = [];
  for (const stock of CPO_STOCK_LIST) {
    try {
      const snapshot = await getStockSnapshot(stock.code);
      if (snapshot) {
        results.push({
          code: stock.code,
          name: stock.name,
          ...snapshot,
          change60d: 0,
          changeYtd: 0,
        });
      }
    } catch {
      // 单个失败不影响整体
    }
  }

  if (results.length > 0) {
    results.sort((a, b) => b.changePercent - a.changePercent);
    setCache(cacheKey, results, 30 * 1000);
    return results;
  }

  return getFallbackCPOStocks();
}

/**
 * 获取个股K线数据（日K线）
 */
export async function getStockKline(code: string, days: number = 120) {
  const cacheKey = `kline_${code}_${days}`;
  const cached = getCached<any>(cacheKey);
  if (cached) return cached;

  const marketCode = code.startsWith('6') ? `1.${code}` : `0.${code}`;

  try {
    const response = await axios.get(
      `https://push2his.eastmoney.com/api/qt/stock/kline/get`,
      {
        params: {
          secid: marketCode,
          ut: 'fa5fd1943c7b386f172d6893dbbd4dc1',
          fields1: 'f1,f2,f3,f4,f5,f6',
          fields2: 'f51,f52,f53,f54,f55,f56,f57,f58,f59,f60,f61',
          klt: 101,  // 日K线
          fqt: 1,    // 前复权
          end: '20500101',
          lmt: days,
          _: Date.now(),
        },
        headers: {
          'Referer': 'https://quote.eastmoney.com/',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
      }
    );

    const klines = (response.data?.data?.klines || []).map((line: string) => {
      // K线格式: 日期,开盘,收盘,最高,最低,成交量,成交额,振幅,涨跌幅,涨跌额,换手率
      // 注意：OHLC价格需要除以10转换为元
      const parts = line.split(',');
      return {
        date: parts[0],
        open: parseFloat(parts[1]) / 10,
        close: parseFloat(parts[2]) / 10,
        high: parseFloat(parts[3]) / 10,
        low: parseFloat(parts[4]) / 10,
        volume: parseFloat(parts[5]),
        amount: parseFloat(parts[6]),
      };
    });

    setCache(cacheKey, klines, 5 * 60 * 1000);
    return klines;
  } catch (error) {
    console.error(`获取个股K线失败 (${code}):`, error);
    return [];
  }
}

/**
 * 获取个股实时行情快照
 */
export async function getStockSnapshot(code: string) {
  const marketCode = code.startsWith('6') ? `1.${code}` : `0.${code}`;

  try {
    const response = await axios.get(`${EASTMONEY_API}/stock/get`, {
      params: {
        secid: marketCode,
        ut: 'fa5fd1943c7b386f172d6893dbbd4dc1',
        fields: 'f43,f44,f45,f46,f47,f48,f49,f50,f51,f52,f55,f57,f58,f60,f116,f117,f162,f167,f168,f169,f170,f171',
        _: Date.now(),
      },
      headers: {
        'Referer': 'https://quote.eastmoney.com/',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });

    const d = response.data?.data || {};
    return {
      price: (d.f43 || 0) / 1000,                   // 最新价（元）
      high: (d.f44 || 0) / 1000,                     // 最高价
      low: (d.f45 || 0) / 1000,                      // 最低价
      open: (d.f46 || 0) / 1000,                     // 开盘价
      volume: d.f47 || 0,                             // 成交量（手）
      amount: d.f48 || 0,                             // 成交额（元）
      changePercent: (d.f170 || 0) / 100,             // 涨跌幅(%)
      changeAmount: (d.f169 || 0) / 1000,             // 涨跌额（元）
      turnoverRate: (d.f168 || 0) / 100,              // 换手率(%)
      pe: (d.f162 || 0) / 100,                        // 市盈率
      totalMarketCap: d.f116 || 0,                    // 总市值（元）
      circulatingCap: d.f117 || 0,                    // 流通市值（元）
      amplitude: (d.f50 || 0) / 100,                  // 振幅(%)
      preClose: (d.f60 || 0) / 1000,                  // 昨收（元）
    };
  } catch (error) {
    console.error(`获取个股快照失败 (${code}):`, error);
    return null;
  }
}

/**
 * 获取公司基本信息
 */
export async function getCompanyInfo(code: string) {
  const marketCode = code.startsWith('6') ? `1.${code}` : `0.${code}`;

  try {
    const response = await axios.get(
      `https://emweb.securities.eastmoney.com/PC_HSF10/CompanySurvey/CompanySurveyAjax`,
      {
        params: { code: marketCode },
        headers: {
          'Referer': 'https://emweb.securities.eastmoney.com/',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
      }
    );

    const d = response.data || {};
    return {
      name: d.gsmc || '',
      code: code,
      fullName: d.gsqc || '',
      englishName: d.ywjc || '',
      establishDate: d.clrq || '',
      listDate: d.ssrq || '',
      registeredCapital: d.zczb || '',
      business: d.zyyw || '',       // 主营业务
      industry: d.sshy || '',       // 所属行业
      region: d.szdq || '',         // 所在地区
      chairman: d.frdb || '',       // 法人代表
      employees: d.ygrs || '',      // 员工人数
      website: d.gswz || '',        // 公司网址
      profile: d.gsjj || '',        // 公司简介
    };
  } catch (error) {
    console.error(`获取公司信息失败 (${code}):`, error);
    return null;
  }
}

/**
 * CPO板块成分股兜底数据（API失败时使用）
 */
function getFallbackCPOStocks() {
  const stocks = [
    { code: '300308', name: '中际旭创' },
    { code: '300502', name: '新易盛' },
    { code: '300394', name: '天孚通信' },
    { code: '002281', name: '光迅科技' },
    { code: '000988', name: '华工科技' },
    { code: '688498', name: '源杰科技' },
    { code: '301205', name: '联特科技' },
    { code: '688205', name: '德科立' },
    { code: '603083', name: '剑桥科技' },
    { code: '601869', name: '长飞光纤' },
    { code: '300570', name: '太辰光' },
    { code: '688195', name: '腾景科技' },
    { code: '300548', name: '博创科技' },
    { code: '300620', name: '光库科技' },
    { code: '688313', name: '仕佳光子' },
    { code: '600105', name: '永鼎股份' },
    { code: '688662', name: '富信科技' },
    { code: '300757', name: '罗博特科' },
  ];
  return stocks.map((s) => ({
    ...s,
    price: 0,
    changePercent: 0,
    changeAmount: 0,
    volume: 0,
    amount: 0,
    amplitude: 0,
    turnoverRate: 0,
    pe: 0,
    high: 0,
    low: 0,
    open: 0,
    preClose: 0,
    totalMarketCap: 0,
    circulatingCap: 0,
    pb: 0,
    change60d: 0,
    changeYtd: 0,
  }));
}
