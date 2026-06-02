import axios from 'axios';
import type { ApiResponse, CPOStock, KlineData, ResearchReport } from '../types';

// 生产环境使用环境变量指定的后端地址，开发环境使用 Vite 代理
const baseURL = import.meta.env.PROD
  ? (import.meta.env.VITE_API_BASE_URL || '/api')
  : '/api';

const api = axios.create({
  baseURL,
  timeout: 30000,
});

// 获取CPO板块所有股票
export async function fetchCPOStocks(): Promise<CPOStock[]> {
  const res = await api.get<ApiResponse<CPOStock[]>>('/cpo-stocks');
  return res.data.data;
}

// 获取个股K线数据
export async function fetchKlineData(code: string, days: number = 120): Promise<KlineData[]> {
  const res = await api.get<ApiResponse<KlineData[]>>(`/stock/${code}/kline`, {
    params: { days },
  });
  return res.data.data;
}

// 生成研报
export async function generateReport(code: string, name: string): Promise<ResearchReport> {
  const res = await api.post<ApiResponse<ResearchReport>>('/report', { code, name });
  return res.data.data;
}
