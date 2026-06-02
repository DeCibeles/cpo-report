// CPO板块股票数据
export interface CPOStock {
  code: string;
  name: string;
  price: number;
  changePercent: number;
  changeAmount: number;
  volume: number;
  amount: number;
  amplitude: number;
  turnoverRate: number;
  pe: number;
  high: number;
  low: number;
  open: number;
  preClose: number;
  totalMarketCap: number;
  circulatingCap: number;
  pb: number;
  change60d: number;
  changeYtd: number;
}

// K线数据点
export interface KlineData {
  date: string;
  open: number;
  close: number;
  high: number;
  low: number;
  volume: number;
  amount: number;
}

// 公司基本信息
export interface CompanyInfo {
  name: string;
  code: string;
  fullName: string;
  englishName: string;
  establishDate: string;
  listDate: string;
  registeredCapital: string;
  business: string;
  industry: string;
  region: string;
  chairman: string;
  employees: string;
  website: string;
  profile: string;
}

// 研报完整结构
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

// API响应泛型
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  total?: number;
  updateTime?: string;
}
