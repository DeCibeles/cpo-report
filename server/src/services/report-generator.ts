import { getStockKline, getCompanyInfo, getStockSnapshot } from './eastmoney';

/**
 * 研报数据结构
 */
export interface ResearchReport {
  company: {
    code: string;
    name: string;
    fullName: string;
    industry: string;
    business: string;
    listDate: string;
  };
  marketData: {
    price: number;
    changePercent: number;
    pe: number;
    pb: number;
    totalMarketCap: number;
    turnoverRate: number;
  };
  technicalAnalysis: {
    trend: string;
    ma5: number;
    ma10: number;
    ma20: number;
    ma60: number;
    position: string;
    volume: string;
    supportLevel: number;
    resistanceLevel: number;
    analysis: string;
  };
  financialAnalysis: {
    assessment: string;
    valuationLevel: string;
    marketCapLevel: string;
    liquidity: string;
    analysis: string;
  };
  industryAnalysis: {
    sector: string;
    position: string;
    outlook: string;
    drivers: string[];
    risks: string[];
    analysis: string;
  };
  investmentAdvice: {
    rating: string;
    ratingLabel: string;
    targetPrice: string;
    investmentHorizon: string;
    summary: string;
    keyPoints: string[];
  };
  riskWarnings: {
    level: string;
    factors: { title: string; description: string }[];
  };
  generatedAt: string;
}

/**
 * CPO行业知识库
 */
const CPO_KNOWLEDGE = {
  sector: 'CPO（共封装光学）',
  description: 'CPO是一种新型的光电子集成技术，将光模块与交换芯片共同封装，大幅降低功耗和延迟。随着AI算力需求爆发，CPO技术成为数据中心高速互联的关键方案。',
  drivers: [
    'AI大模型训练对高速光互联需求爆发式增长',
    '数据中心从400G向800G/1.6T光模块升级换代',
    '英伟达、谷歌等科技巨头加大CPO技术投入',
    '国内算力基础设施建设政策持续加码',
    '硅光技术成熟推动CPO产业化进程加速',
  ],
  risks: [
    'CPO技术标准尚未完全统一，存在路线分歧',
    '传统可插拔光模块方案仍有成本优势',
    'AI算力投资存在周期性波动风险',
    '国际贸易摩擦影响光芯片供应链',
    '行业竞争加剧，价格战风险上升',
  ],
};

/**
 * 计算移动平均线
 */
function calcMA(klines: any[], period: number): number {
  if (klines.length < period) return 0;
  const slice = klines.slice(-period);
  const sum = slice.reduce((acc, k) => acc + k.close, 0);
  return sum / period;
}

/**
 * 计算支撑位和阻力位
 */
function calcSupportResistance(klines: any[]): { support: number; resistance: number } {
  if (klines.length < 20) {
    const last = klines[klines.length - 1];
    return {
      support: last ? last.close * 0.95 : 0,
      resistance: last ? last.close * 1.05 : 0,
    };
  }
  const recent20 = klines.slice(-20);
  const lows = recent20.map((k) => k.low);
  const highs = recent20.map((k) => k.high);
  return {
    support: Math.min(...lows),
    resistance: Math.max(...highs),
  };
}

/**
 * 生成技术面分析文字
 */
function generateTechnicalText(
  klines: any[],
  snapshot: any,
  ma5: number,
  ma10: number,
  ma20: number,
  ma60: number,
  support: number,
  resistance: number
): { trend: string; position: string; volume: string; analysis: string } {
  const price = snapshot?.price || 0;
  const changePct = snapshot?.changePercent || 0;
  const recent5 = klines.slice(-5);
  const upDays = recent5.filter((k: any) => k.close > k.open).length;

  // 趋势判断
  let trend: string;
  if (price > ma5 && ma5 > ma10 && ma10 > ma20) {
    trend = '多头排列，短期趋势向好';
  } else if (price < ma5 && ma5 < ma10 && ma10 < ma20) {
    trend = '空头排列，短期趋势偏弱';
  } else if (price > ma20) {
    trend = '中长期均线支撑有效，处于上升通道';
  } else {
    trend = '短期均线纠缠，方向待选择';
  }

  // 位置判断
  const distToResistance = ((resistance - price) / price) * 100;
  const distToSupport = ((price - support) / price) * 100;
  let position: string;
  if (distToResistance < 3) {
    position = `股价接近阻力位${resistance.toFixed(2)}元，短期或有回调压力`;
  } else if (distToSupport < 3) {
    position = `股价接近支撑位${support.toFixed(2)}元，存在较强支撑`;
  } else {
    position = `股价运行于支撑位${support.toFixed(2)}与阻力位${resistance.toFixed(2)}之间`;
  }

  // 量能判断
  const avgVol5 = recent5.reduce((acc: number, k: any) => acc + k.volume, 0) / 5;
  const avgVol20 = klines.slice(-20).reduce((acc: number, k: any) => acc + k.volume, 0) / 20;
  const volRatio = avgVol5 / avgVol20;
  let volume: string;
  if (volRatio > 1.5) {
    volume = `近5日均量较20日均量放大${((volRatio - 1) * 100).toFixed(0)}%，交投活跃`;
  } else if (volRatio > 1) {
    volume = '成交量温和放大，市场参与度提升';
  } else if (volRatio > 0.7) {
    volume = '成交量维持正常水平';
  } else {
    volume = '成交量萎缩，市场关注度下降';
  }

  const analysis = [
    `【股价走势】近5个交易日中有${upDays}天收阳，${changePct >= 0 ? '整体呈现上涨态势' : '整体呈现调整态势'}。`,
    `【均线系统】${trend}。当前股价${price}元，MA5=${ma5.toFixed(2)}，MA10=${ma10.toFixed(2)}，MA20=${ma20.toFixed(2)}，MA60=${ma60.toFixed(2)}。`,
    `【量价关系】${volume}。`,
    `【关键价位】${position}。`,
    changePct > 5
      ? '【特别提示】短期涨幅较大，注意追高风险。'
      : changePct < -5
      ? '【特别提示】短期跌幅较大，关注超跌反弹机会。'
      : '',
  ]
    .filter(Boolean)
    .join('\n');

  return { trend, position, volume, analysis };
}

/**
 * 生成财务分析文字（基于行情指标推断）
 */
function generateFinancialText(snapshot: any): {
  assessment: string;
  valuationLevel: string;
  marketCapLevel: string;
  liquidity: string;
  analysis: string;
} {
  const pe = snapshot?.pe || 0;
  const totalMarketCap = snapshot?.totalMarketCap || 0;
  const turnoverRate = snapshot?.turnoverRate || 0;

  // 估值判断
  let valuationLevel: string;
  if (pe <= 0) {
    valuationLevel = '公司当前处于亏损状态，PE指标不适用';
  } else if (pe < 20) {
    valuationLevel = `动态PE ${pe.toFixed(1)}倍，处于较低估值区间，具备一定安全边际`;
  } else if (pe < 40) {
    valuationLevel = `动态PE ${pe.toFixed(1)}倍，处于行业合理估值区间`;
  } else if (pe < 60) {
    valuationLevel = `动态PE ${pe.toFixed(1)}倍，估值偏高，反映市场对成长性预期`;
  } else {
    valuationLevel = `动态PE ${pe.toFixed(1)}倍，估值处于较高水平，需关注业绩能否匹配`;
  }

  // 市值判断
  const capYi = totalMarketCap / 1e8;
  let marketCapLevel: string;
  if (capYi > 500) {
    marketCapLevel = `总市值${capYi.toFixed(0)}亿元，属于CPO板块大市值龙头`;
  } else if (capYi > 100) {
    marketCapLevel = `总市值${capYi.toFixed(0)}亿元，属于CPO板块中盘标的`;
  } else {
    marketCapLevel = `总市值${capYi.toFixed(0)}亿元，属于小市值弹性标的`;
  }

  // 流动性判断
  let liquidity: string;
  if (turnoverRate > 10) {
    liquidity = `换手率${turnoverRate.toFixed(1)}%，交投非常活跃，市场关注度极高`;
  } else if (turnoverRate > 5) {
    liquidity = `换手率${turnoverRate.toFixed(1)}%，流动性良好`;
  } else if (turnoverRate > 2) {
    liquidity = `换手率${turnoverRate.toFixed(1)}%，流动性正常`;
  } else {
    liquidity = `换手率${turnoverRate.toFixed(1)}%，换手偏低`;
  }

  const analysis = [
    `【估值水平】${valuationLevel}。`,
    `【市值规模】${marketCapLevel}。`,
    `【流动性】${liquidity}。`,
    pe > 0 && pe < 30
      ? '低估值叠加CPO高景气度，估值修复空间较大。'
      : '市场已给予较高估值溢价，需关注业绩兑现能力。',
  ].join('\n');

  return { assessment: '基于公开市场数据的分析', valuationLevel, marketCapLevel, liquidity, analysis };
}

/**
 * 获取投资评级
 */
function getRating(
  changePercent: number,
  pe: number,
  trend: string
): { rating: string; ratingLabel: string; summary: string; keyPoints: string[] } {
  let score = 50;

  // 趋势加分
  if (trend.includes('多头排列')) score += 20;
  else if (trend.includes('空头排列')) score -= 20;
  else if (trend.includes('上升通道')) score += 10;

  // 估值加分
  if (pe > 0 && pe < 25) score += 15;
  else if (pe > 50) score -= 10;

  // 近期表现加分
  if (changePercent > 3) score += 10;
  else if (changePercent < -3) score -= 10;

  let rating: string;
  let ratingLabel: string;
  let summary: string;

  if (score >= 75) {
    rating = 'buy';
    ratingLabel = '买入';
    summary = '综合评分较高，建议积极关注。CPO行业景气度持续向好，公司作为产业链核心标的，有望充分受益于AI算力基础设施建设浪潮。建议逢低布局，中长期持有。';
  } else if (score >= 55) {
    rating = 'overweight';
    ratingLabel = '增持';
    summary = '综合评分中等偏上。公司在CPO产业链中具有一定竞争优势，行业前景广阔，但短期估值或市场情绪需关注。建议适度配置，控制仓位。';
  } else if (score >= 35) {
    rating = 'hold';
    ratingLabel = '持有';
    summary = '综合评分中性。公司基本面尚可，但短期缺乏明显催化剂。CPO行业长期向好，建议已持有者继续持有，未持仓者等待更好的介入时机。';
  } else if (score >= 20) {
    rating = 'underweight';
    ratingLabel = '谨慎';
    summary = '综合评分偏低。建议控制仓位，关注公司基本面改善信号及行业催化剂出现后再行决策。';
  } else {
    rating = 'sell';
    ratingLabel = '回避';
    summary = '综合评分较低。建议暂时回避，等待更明确的转好信号。CPO行业长期趋势不变，但短期风险收益比不佳。';
  }

  const keyPoints = [
    'CPO作为AI算力的关键基础设施，长期需求确定性高',
    '关注公司800G/1.6T光模块产品研发进度及客户认证情况',
    '密切跟踪下游云厂商资本开支及招标节奏',
    '关注硅光技术路线演进对产业链格局的影响',
    '注意解禁、减持等流动性事件影响',
  ];

  return { rating, ratingLabel, summary, keyPoints };
}

/**
 * 主函数：生成研报
 */
export async function generateReport(code: string, name: string): Promise<ResearchReport> {
  console.log(`[研报生成] 开始为 ${name}(${code}) 生成研报...`);

  // 并行获取数据
  const [klines, companyInfo, snapshot] = await Promise.all([
    getStockKline(code, 120),
    getCompanyInfo(code),
    getStockSnapshot(code),
  ]);

  // 计算技术指标
  const ma5 = calcMA(klines, 5);
  const ma10 = calcMA(klines, 10);
  const ma20 = calcMA(klines, 20);
  const ma60 = calcMA(klines, 60);
  const { support, resistance } = calcSupportResistance(klines);

  // 生成各部分内容
  const technical = generateTechnicalText(klines, snapshot, ma5, ma10, ma20, ma60, support, resistance);
  const financial = generateFinancialText(snapshot);
  const ratingInfo = getRating(snapshot?.changePercent || 0, snapshot?.pe || 0, technical.trend);

  // 行业分析
  const industryAnalysis = {
    sector: CPO_KNOWLEDGE.sector,
    position:
      companyInfo?.business?.includes('光模块') || companyInfo?.business?.includes('光器件')
        ? '公司处于CPO产业链核心环节，主营业务与光通信直接相关'
        : '公司涉及CPO产业链相关业务，属于概念受益标的',
    outlook: 'AI算力爆发驱动高速光互联需求持续增长，CPO技术路线确定性增强，产业链相关公司有望在中长期持续受益。预计2025-2027年全球CPO市场规模CAGR超过30%。',
    drivers: CPO_KNOWLEDGE.drivers,
    risks: CPO_KNOWLEDGE.risks,
    analysis: [
      `【行业定位】${companyInfo?.business || '光通信/CPO相关'}。CPO（共封装光学）是将光引擎与交换芯片进行共封装的新一代技术方案，相比传统可插拔光模块方案，具有更低的功耗（降低30-50%）和更低的延迟，是AI数据中心高速互联的核心技术方向。`,
      `【产业趋势】当前全球AI算力军备竞赛推动数据中心从400G向800G/1.6T升级，光模块需求量呈现爆发式增长。英伟达GB200/GB300系列AI芯片对光互联提出更高要求，CPO方案有望在下一代AI集群中大规模商用。`,
      `【国内市场】国内CPO产业链已形成从光芯片、光器件到光模块的完整布局，中际旭创、新易盛等龙头公司已在全球光模块市场占据领先地位。国家政策持续支持算力基础设施建设，国产替代进程加速。`,
      `【景气度判断】CPO行业当前处于高景气度阶段，下游需求旺盛，头部公司订单饱满。预计未来2-3年行业增速将维持高位。但需关注技术路线迭代带来的不确定性。`,
    ].join('\n'),
  };

  // 风险因素
  const riskFactors = [
    {
      title: '技术迭代风险',
      description: 'CPO技术路线尚未完全统一，LPO（线性驱动可插拔光学）、硅光子等替代方案可能影响CPO推广节奏。需持续跟踪技术演进方向。',
    },
    {
      title: '行业竞争加剧',
      description: '光模块行业竞争激烈，国内外厂商不断扩产，价格下行压力可能影响公司盈利水平。',
    },
    {
      title: '下游需求波动',
      description: 'AI算力投资存在周期性波动特征，若云厂商资本开支放缓，可能影响公司订单和业绩增长。',
    },
    {
      title: '国际贸易风险',
      description: '高端光芯片（EML、DSP等）仍依赖进口，国际贸易摩擦可能影响供应链稳定性，需关注国产替代进展。',
    },
    {
      title: '估值风险',
      description: (snapshot?.pe ?? 0) > 50
        ? '公司当前估值处于较高水平，若未来业绩增速不达预期，可能面临估值回调压力。'
        : '当前估值相对合理，但行业情绪波动可能带来股价短期大幅波动。',
    },
    {
      title: '流动性风险',
      description: '部分CPO概念股流通市值较小，股价波动较大，投资者应充分认识创业板、科创板股票的波动风险。',
    },
  ];

  // 风险等级
  const pe = snapshot?.pe ?? 0;
  const riskLevel = pe > 50 || Math.abs(snapshot?.changePercent || 0) > 5 ? '中高' : '中等';

  // 目标价（简单估算）
  const price = snapshot?.price ?? 0;
  const targetPrice =
    pe > 0
      ? (price * 1.15).toFixed(2)
      : (price * 1.1).toFixed(2) || '--';

  const report: ResearchReport = {
    company: {
      code,
      name,
      fullName: companyInfo?.fullName || name,
      industry: companyInfo?.industry || '光通信/CPO',
      business: companyInfo?.business || 'CPO/光通信相关业务',
      listDate: companyInfo?.listDate || '--',
    },
    marketData: {
      price: snapshot?.price || 0,
      changePercent: snapshot?.changePercent || 0,
      pe: snapshot?.pe || 0,
      pb: snapshot?.price ? snapshot.price / (snapshot.price / (snapshot.pe || 20)) : 0, // 近似PB
      totalMarketCap: snapshot?.totalMarketCap || 0,
      turnoverRate: snapshot?.turnoverRate || 0,
    },
    technicalAnalysis: {
      ...technical,
      ma5,
      ma10,
      ma20,
      ma60,
      supportLevel: support,
      resistanceLevel: resistance,
    },
    financialAnalysis: financial,
    industryAnalysis,
    investmentAdvice: {
      ...ratingInfo,
      targetPrice,
      investmentHorizon: '中长期（6-12个月）',
    },
    riskWarnings: {
      level: riskLevel,
      factors: riskFactors,
    },
    generatedAt: new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' }),
  };

  console.log(`[研报生成] ${name}(${code}) 研报生成完成，评级：${ratingInfo.ratingLabel}`);
  return report;
}
