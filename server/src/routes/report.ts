import { Router, Request, Response } from 'express';
import { generateReport } from '../services/report-generator';

export const reportRoutes = Router();

/**
 * POST /api/report
 * 生成个股研报
 * Body: { code: string, name: string }
 */
reportRoutes.post('/report', async (req: Request, res: Response) => {
  const { code, name } = req.body;

  if (!code || !name) {
    res.status(400).json({
      success: false,
      message: '请提供股票代码和名称',
    });
    return;
  }

  try {
    const report = await generateReport(code, name);
    res.json({
      success: true,
      data: report,
    });
  } catch (error: any) {
    console.error(`生成研报失败 (${code}):`, error);
    res.status(500).json({
      success: false,
      message: '生成研报失败',
      error: error.message,
    });
  }
});
