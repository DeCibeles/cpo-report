import { Router, Request, Response } from 'express';
import { getCPOStocks, getStockKline, getStockSnapshot, getCompanyInfo } from '../services/eastmoney';

export const stockRoutes = Router();

/**
 * GET /api/cpo-stocks
 * 获取CPO板块所有成分股及实时行情
 */
stockRoutes.get('/cpo-stocks', async (_req: Request, res: Response) => {
  try {
    const stocks = await getCPOStocks();
    res.json({
      success: true,
      data: stocks,
      total: stocks.length,
      updateTime: new Date().toLocaleString('zh-CN'),
    });
  } catch (error: any) {
    console.error('获取CPO板块数据失败:', error);
    res.status(500).json({
      success: false,
      message: '获取CPO板块数据失败',
      error: error.message,
    });
  }
});

/**
 * GET /api/stock/:code
 * 获取个股详细信息（实时行情+基本信息）
 */
stockRoutes.get('/stock/:code', async (req: Request, res: Response) => {
  const { code } = req.params;
  try {
    const [snapshot, companyInfo] = await Promise.all([
      getStockSnapshot(code),
      getCompanyInfo(code),
    ]);
    res.json({
      success: true,
      data: {
        snapshot,
        companyInfo,
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: `获取个股 ${code} 信息失败`,
      error: error.message,
    });
  }
});

/**
 * GET /api/stock/:code/kline
 * 获取个股K线数据，支持days参数（默认120天）
 */
stockRoutes.get('/stock/:code/kline', async (req: Request, res: Response) => {
  const { code } = req.params;
  const days = parseInt(req.query.days as string) || 120;
  try {
    const klines = await getStockKline(code, Math.min(days, 365));
    res.json({
      success: true,
      data: klines,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: `获取个股 ${code} K线数据失败`,
      error: error.message,
    });
  }
});
