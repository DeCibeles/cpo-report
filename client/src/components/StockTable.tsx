import { useState, useMemo } from 'react';
import { Table, Input, Button, Space, Tag, Typography, Tooltip } from 'antd';
import {
  SearchOutlined,
  FileTextOutlined,
  RiseOutlined,
  FallOutlined,
  MinusOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import type { CPOStock } from '../types';
import {
  formatNumber,
  formatChangePercent,
  formatAmount,
  formatVolume,
  getChangeColor,
} from '../utils/format';

const { Text } = Typography;

interface StockTableProps {
  stocks: CPOStock[];
  selectedCode?: string;
  onStockClick: (stock: CPOStock) => void;
  onGenerateReport: (stock: CPOStock) => void;
}

export default function StockTable({
  stocks,
  selectedCode,
  onStockClick,
  onGenerateReport,
}: StockTableProps) {
  const [searchText, setSearchText] = useState('');
  const [sortField, setSortField] = useState<string>('changePercent');
  const [sortOrder, setSortOrder] = useState<'ascend' | 'descend'>('descend');

  // 过滤和排序后的股票列表
  const filteredStocks = useMemo(() => {
    let result = [...stocks];

    // 搜索过滤
    if (searchText) {
      const keyword = searchText.toLowerCase();
      result = result.filter(
        (s) =>
          s.name.toLowerCase().includes(keyword) ||
          s.code.includes(keyword)
      );
    }

    // 排序
    result.sort((a: any, b: any) => {
      const aVal = a[sortField] || 0;
      const bVal = b[sortField] || 0;
      return sortOrder === 'descend' ? bVal - aVal : aVal - bVal;
    });

    return result;
  }, [stocks, searchText, sortField, sortOrder]);

  // 表格列定义
  const columns: ColumnsType<CPOStock> = [
    {
      title: '股票',
      dataIndex: 'name',
      key: 'name',
      width: 110,
      fixed: 'left',
      render: (name: string, record: CPOStock) => (
        <div>
          <Text strong style={{ fontSize: 14, color: '#e8e8e8' }}>
            {name}
          </Text>
          <br />
          <Text type="secondary" style={{ fontSize: 12 }}>
            {record.code}
          </Text>
        </div>
      ),
    },
    {
      title: '最新价',
      dataIndex: 'price',
      key: 'price',
      width: 80,
      align: 'right',
      sorter: true,
      render: (val: number) => (
        <Text strong style={{ fontSize: 14, color: '#e8e8e8' }}>
          {formatNumber(val)}
        </Text>
      ),
    },
    {
      title: '涨跌幅',
      dataIndex: 'changePercent',
      key: 'changePercent',
      width: 90,
      align: 'right',
      defaultSortOrder: 'descend',
      sorter: true,
      render: (val: number) => {
        const color = getChangeColor(val);
        const icon =
          val > 0 ? (
            <RiseOutlined />
          ) : val < 0 ? (
            <FallOutlined />
          ) : (
            <MinusOutlined />
          );
        return (
          <Text strong style={{ color, fontSize: 14 }}>
            {icon} {formatChangePercent(val)}
          </Text>
        );
      },
    },
    {
      title: '涨跌额',
      dataIndex: 'changeAmount',
      key: 'changeAmount',
      width: 80,
      align: 'right',
      render: (val: number, record: CPOStock) => {
        const color = getChangeColor(record.changePercent);
        return <Text style={{ color }}>{val > 0 ? '+' : ''}{formatNumber(val)}</Text>;
      },
    },
    {
      title: '成交额',
      dataIndex: 'amount',
      key: 'amount',
      width: 90,
      align: 'right',
      render: (val: number) => (
        <Text style={{ fontSize: 12, color: '#8c8c8c' }}>{formatAmount(val)}</Text>
      ),
    },
    {
      title: '换手率',
      dataIndex: 'turnoverRate',
      key: 'turnoverRate',
      width: 80,
      align: 'right',
      render: (val: number) => (
        <Text style={{ fontSize: 13 }}>
          {val ? val.toFixed(2) + '%' : '--'}
        </Text>
      ),
    },
    {
      title: '市盈率',
      dataIndex: 'pe',
      key: 'pe',
      width: 80,
      align: 'right',
      render: (val: number) => {
        if (!val || val <= 0) return <Text type="secondary">亏损</Text>;
        const color = val > 50 ? '#fa8c16' : val > 30 ? '#e8e8e8' : '#52c41a';
        return <Text style={{ color }}>{val.toFixed(1)}</Text>;
      },
    },
    {
      title: '总市值',
      dataIndex: 'totalMarketCap',
      key: 'totalMarketCap',
      width: 90,
      align: 'right',
      render: (val: number) => (
        <Text style={{ fontSize: 12, color: '#8c8c8c' }}>
          {val ? (val / 1e8).toFixed(0) + '亿' : '--'}
        </Text>
      ),
    },
    {
      title: '60日涨跌',
      dataIndex: 'change60d',
      key: 'change60d',
      width: 85,
      align: 'right',
      render: (val: number) => {
        if (val === undefined || val === null) return '--';
        const color = getChangeColor(val);
        return <Text style={{ color, fontSize: 13 }}>{formatChangePercent(val)}</Text>;
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 90,
      align: 'center',
      fixed: 'right',
      render: (_: any, record: CPOStock) => (
        <Tooltip title="生成该公司的投资研报">
          <Button
            type="primary"
            size="small"
            icon={<FileTextOutlined />}
            onClick={(e) => {
              e.stopPropagation();
              onGenerateReport(record);
            }}
          >
            研报
          </Button>
        </Tooltip>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* 顶部：搜索栏和操作区 */}
      <div
        style={{
          padding: '12px 16px',
          borderBottom: '1px solid #1f1f1f',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Space>
          <Input
            placeholder="搜索股票名称或代码..."
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            allowClear
            style={{ width: 220 }}
          />
          <Tag color="blue">CPO概念</Tag>
        </Space>
        <Text type="secondary" style={{ fontSize: 13 }}>
          {filteredStocks.length} / {stocks.length} 只股票
        </Text>
      </div>

      {/* 表格 */}
      <div style={{ flex: 1, overflow: 'auto' }}>
        <Table<CPOStock>
          columns={columns}
          dataSource={filteredStocks}
          rowKey="code"
          size="small"
          pagination={false}
          scroll={{ x: 900, y: 'calc(100vh - 240px)' }}
          showSorterTooltip={false}
          rowClassName={(record) =>
            record.code === selectedCode ? 'ant-table-row-selected' : ''
          }
          onRow={(record) => ({
            onClick: () => onStockClick(record),
            style: { cursor: 'pointer' },
          })}
          onChange={(_pagination, _filters, sorter: any) => {
            if (sorter.field) {
              setSortField(sorter.field as string);
              setSortOrder(sorter.order === 'ascend' ? 'ascend' : 'descend');
            }
          }}
        />
      </div>
    </div>
  );
}
