import { useState, useEffect, useCallback } from 'react';
import { Layout, Typography, Spin, message } from 'antd';
import { DashboardOutlined } from '@ant-design/icons';
import StockTable from './components/StockTable';
import StockChart from './components/StockChart';
import ReportModal from './components/ReportModal';
import { fetchCPOStocks, generateReport } from './services/api';
import type { CPOStock, ResearchReport } from './types';

const { Header, Content } = Layout;
const { Title } = Typography;

function App() {
  const [stocks, setStocks] = useState<CPOStock[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStock, setSelectedStock] = useState<CPOStock | null>(null);
  const [reportVisible, setReportVisible] = useState(false);
  const [currentReport, setCurrentReport] = useState<ResearchReport | null>(null);
  const [reportLoading, setReportLoading] = useState(false);

  // 加载CPO板块数据
  const loadStocks = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchCPOStocks();
      setStocks(data);
      // 默认选第一只股票
      if (!selectedStock && data.length > 0) {
        setSelectedStock(data[0]);
      }
    } catch (err) {
      message.error('加载CPO板块数据失败，请确认后端服务已启动');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [selectedStock]);

  useEffect(() => {
    loadStocks();
    // 每30秒自动刷新
    const timer = setInterval(loadStocks, 30000);
    return () => clearInterval(timer);
  }, [loadStocks]);

  // 点击股票行 → 显示K线图
  const handleStockClick = (stock: CPOStock) => {
    setSelectedStock(stock);
    setCurrentReport(null);
  };

  // 点击"生成研报"按钮
  const handleGenerateReport = async (stock: CPOStock) => {
    setReportLoading(true);
    setReportVisible(true);
    try {
      const report = await generateReport(stock.code, stock.name);
      setCurrentReport(report);
    } catch (err) {
      message.error('生成研报失败');
      console.error(err);
      setReportVisible(false);
    } finally {
      setReportLoading(false);
    }
  };

  // 统计数据
  const upCount = stocks.filter((s) => s.changePercent > 0).length;
  const downCount = stocks.filter((s) => s.changePercent < 0).length;
  const avgChange =
    stocks.length > 0
      ? stocks.reduce((acc, s) => acc + s.changePercent, 0) / stocks.length
      : 0;

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 24px',
          background: 'linear-gradient(135deg, #0d1b2a 0%, #1b2838 100%)',
          borderBottom: '1px solid #1f1f1f',
          height: 64,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <DashboardOutlined style={{ fontSize: 28, color: '#1677ff' }} />
          <Title level={3} style={{ margin: 0, color: '#e8e8e8' }}>
            CPO板块研报系统
          </Title>
        </div>
        <div style={{ display: 'flex', gap: 24, fontSize: 14, color: '#8c8c8c' }}>
          <span>
            成分股 <b style={{ color: '#e8e8e8' }}>{stocks.length}</b> 只
          </span>
          <span>
            上涨 <b style={{ color: '#cf1322' }}>{upCount}</b> 只
          </span>
          <span>
            下跌 <b style={{ color: '#3f8600' }}>{downCount}</b> 只
          </span>
          <span>
            板块均涨幅{' '}
            <b
              style={{
                color: avgChange > 0 ? '#cf1322' : avgChange < 0 ? '#3f8600' : '#8c8c8c',
              }}
            >
              {avgChange > 0 ? '+' : ''}
              {avgChange.toFixed(2)}%
            </b>
          </span>
        </div>
      </Header>

      <Content style={{ padding: 16 }}>
        <Spin spinning={loading} tip="加载行情数据中...">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 380px',
              gap: 16,
              height: 'calc(100vh - 96px)',
            }}
          >
            {/* 左侧：股票列表 */}
            <div
              style={{
                background: '#141414',
                borderRadius: 8,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <StockTable
                stocks={stocks}
                selectedCode={selectedStock?.code}
                onStockClick={handleStockClick}
                onGenerateReport={handleGenerateReport}
              />
            </div>

            {/* 右侧：K线图 */}
            <div
              style={{
                background: '#141414',
                borderRadius: 8,
                padding: 16,
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <StockChart
                stock={selectedStock}
                onGenerateReport={handleGenerateReport}
              />
            </div>
          </div>
        </Spin>

        {/* 研报弹窗 */}
        <ReportModal
          visible={reportVisible}
          loading={reportLoading}
          report={currentReport}
          onClose={() => {
            setReportVisible(false);
            setCurrentReport(null);
          }}
        />
      </Content>
    </Layout>
  );
}

export default App;
