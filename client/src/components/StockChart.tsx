import { useState, useEffect } from 'react';
import { Button, Typography, Space, Divider, Spin, Empty, Descriptions, Tag } from 'antd';
import { FileTextOutlined, RiseOutlined, FallOutlined } from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import type { CPOStock, KlineData } from '../types';
import { fetchKlineData } from '../services/api';
import { formatNumber, formatChangePercent, formatAmount, getChangeColor } from '../utils/format';

const { Title, Text } = Typography;

interface StockChartProps {
  stock: CPOStock | null;
  onGenerateReport: (stock: CPOStock) => void;
}

export default function StockChart({ stock, onGenerateReport }: StockChartProps) {
  const [klines, setKlines] = useState<KlineData[]>([]);
  const [chartLoading, setChartLoading] = useState(false);

  useEffect(() => {
    if (!stock) return;
    let cancelled = false;

    async function load() {
      setChartLoading(true);
      try {
        const data = await fetchKlineData(stock!.code, 120);
        if (!cancelled) setKlines(data);
      } catch {
        if (!cancelled) setKlines([]);
      } finally {
        if (!cancelled) setChartLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [stock?.code]);

  if (!stock) {
    return (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Empty description="点击左侧股票查看K线图" />
      </div>
    );
  }

  // 构建ECharts K线图配置
  const option = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'cross' },
      backgroundColor: 'rgba(20,20,20,0.95)',
      borderColor: '#333',
      textStyle: { color: '#e8e8e8', fontSize: 12 },
    },
    grid: [
      { left: '8%', right: '3%', top: '5%', height: '55%' },
      { left: '8%', right: '3%', top: '68%', height: '20%' },
    ],
    xAxis: [
      {
        type: 'category',
        data: klines.map((k) => k.date),
        axisLine: { lineStyle: { color: '#333' } },
        axisLabel: { color: '#8c8c8c', fontSize: 10, rotate: 30 },
        gridIndex: 0,
      },
      {
        type: 'category',
        data: klines.map((k) => k.date),
        axisLabel: { show: false },
        axisLine: { lineStyle: { color: '#333' } },
        gridIndex: 1,
      },
    ],
    yAxis: [
      {
        type: 'value',
        scale: true,
        axisLine: { lineStyle: { color: '#333' } },
        axisLabel: { color: '#8c8c8c', fontSize: 10 },
        splitLine: { lineStyle: { color: '#1f1f1f' } },
        gridIndex: 0,
      },
      {
        type: 'value',
        axisLabel: { color: '#8c8c8c', fontSize: 10 },
        axisLine: { lineStyle: { color: '#333' } },
        splitLine: { show: false },
        gridIndex: 1,
      },
    ],
    series: [
      {
        name: 'K线',
        type: 'candlestick',
        data: klines.map((k) => [k.open, k.close, k.low, k.high]),
        itemStyle: {
          color: '#cf1322',
          color0: '#3f8600',
          borderColor: '#cf1322',
          borderColor0: '#3f8600',
        },
        gridIndex: 0,
      },
      {
        name: '成交量',
        type: 'bar',
        data: klines.map((k) => k.volume),
        itemStyle: {
          color: (params: any) => {
            const k = klines[params.dataIndex];
            return k && k.close >= k.open ? '#cf1322' : '#3f8600';
          },
        },
        gridIndex: 1,
      },
    ],
  };

  const changeColor = getChangeColor(stock.changePercent);
  const capYi = stock.totalMarketCap ? (stock.totalMarketCap / 1e8).toFixed(0) : '--';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* 股票信息头部 */}
      <div style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <Title level={4} style={{ margin: 0, color: '#e8e8e8' }}>
              {stock.name}
              <Text type="secondary" style={{ fontSize: 14, marginLeft: 8 }}>
                {stock.code}
              </Text>
            </Title>
          </div>
          <Button
            type="primary"
            icon={<FileTextOutlined />}
            onClick={() => onGenerateReport(stock)}
          >
            生成研报
          </Button>
        </div>

        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginTop: 8 }}>
          <Text style={{ fontSize: 28, fontWeight: 'bold', color: changeColor }}>
            {formatNumber(stock.price)}
          </Text>
          <Text style={{ fontSize: 16, color: changeColor }}>
            {stock.changePercent > 0 ? <RiseOutlined /> : <FallOutlined />}
            {' '}{formatChangePercent(stock.changePercent)}
          </Text>
          <Text style={{ fontSize: 13, color: '#8c8c8c' }}>
            成交 {stock.amount ? formatAmount(stock.amount) : '--'}
          </Text>
        </div>

        {/* 关键指标 */}
        <Descriptions size="small" column={3} style={{ marginTop: 8 }} colon={false}>
          <Descriptions.Item label="开盘">{formatNumber(stock.open)}</Descriptions.Item>
          <Descriptions.Item label="最高">{formatNumber(stock.high)}</Descriptions.Item>
          <Descriptions.Item label="最低">{formatNumber(stock.low)}</Descriptions.Item>
          <Descriptions.Item label="昨收">{formatNumber(stock.preClose)}</Descriptions.Item>
          <Descriptions.Item label="换手">{stock.turnoverRate ? stock.turnoverRate.toFixed(2) + '%' : '--'}</Descriptions.Item>
          <Descriptions.Item label="总市值">{capYi}亿</Descriptions.Item>
          <Descriptions.Item label="市盈率">
            {stock.pe && stock.pe > 0 ? (
              <Tag color={stock.pe > 50 ? 'orange' : stock.pe > 30 ? 'default' : 'green'}>
                {stock.pe.toFixed(1)}
              </Tag>
            ) : (
              <Tag color="red">亏损</Tag>
            )}
          </Descriptions.Item>
          <Descriptions.Item label="市净率">
            {stock.pb ? stock.pb.toFixed(2) : '--'}
          </Descriptions.Item>
          <Descriptions.Item label="60日涨跌">
            <Text style={{ color: getChangeColor(stock.change60d || 0) }}>
              {stock.change60d ? formatChangePercent(stock.change60d) : '--'}
            </Text>
          </Descriptions.Item>
        </Descriptions>
      </div>

      <Divider style={{ margin: '8px 0' }} />

      {/* K线图 */}
      <div style={{ flex: 1, minHeight: 0 }}>
        {chartLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
            <Spin tip="加载K线数据..." />
          </div>
        ) : klines.length > 0 ? (
          <ReactECharts option={option} style={{ height: '100%', width: '100%' }} />
        ) : (
          <Empty description="暂无K线数据" />
        )}
      </div>
    </div>
  );
}
