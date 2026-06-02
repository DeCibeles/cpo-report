import { useRef } from 'react';
import {
  Modal,
  Button,
  Spin,
  Typography,
  Tag,
  Descriptions,
  Divider,
  Space,
  List,
  Alert,
  Progress,
  Card,
  Row,
  Col,
  message,
  Empty,
} from 'antd';
import {
  PrinterOutlined,
  DownloadOutlined,
  RiseOutlined,
  FallOutlined,
  SafetyCertificateOutlined,
  ThunderboltOutlined,
  BankOutlined,
  LineChartOutlined,
  WarningOutlined,
  StarFilled,
  StarOutlined,
} from '@ant-design/icons';
import type { ResearchReport } from '../types';
import { formatNumber, formatChangePercent, getChangeColor } from '../utils/format';

const { Title, Text, Paragraph } = Typography;

interface ReportModalProps {
  visible: boolean;
  loading: boolean;
  report: ResearchReport | null;
  onClose: () => void;
}

/**
 * 评级对应的颜色和图标
 */
function getRatingConfig(rating: string) {
  switch (rating) {
    case 'buy':
      return { color: '#cf1322', bgColor: '#fff2e8', text: '买入' };
    case 'overweight':
      return { color: '#fa8c16', bgColor: '#fff7e6', text: '增持' };
    case 'hold':
      return { color: '#1677ff', bgColor: '#e6f4ff', text: '持有' };
    case 'underweight':
      return { color: '#722ed1', bgColor: '#f9f0ff', text: '谨慎' };
    case 'sell':
      return { color: '#3f8600', bgColor: '#f6ffed', text: '回避' };
    default:
      return { color: '#8c8c8c', bgColor: '#fafafa', text: '--' };
  }
}

export default function ReportModal({ visible, loading, report, onClose }: ReportModalProps) {
  const reportRef = useRef<HTMLDivElement>(null);

  // 打印研报
  const handlePrint = () => {
    window.print();
  };

  // 导出PDF（使用浏览器打印功能）
  const handleExportPDF = () => {
    message.info('请使用浏览器打印功能（Ctrl+P），选择"另存为PDF"即可');
    window.print();
  };

  // 加载中
  if (loading) {
    return (
      <Modal
        title="正在生成研报..."
        open={visible}
        onCancel={onClose}
        footer={null}
        width={900}
        destroyOnClose
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 60,
          }}
        >
          <Spin size="large" />
          <Text type="secondary" style={{ marginTop: 24, fontSize: 16 }}>
            正在收集数据并生成专业研报，请稍候...
          </Text>
          <Text type="secondary" style={{ marginTop: 8 }}>
            包含技术分析、财务分析、行业分析及投资建议
          </Text>
        </div>
      </Modal>
    );
  }

  // 无数据
  if (!report) {
    return (
      <Modal title="研报" open={visible} onCancel={onClose} footer={null} width={900} destroyOnClose>
        <Empty description="暂无研报数据" />
      </Modal>
    );
  }

  const ratingCfg = getRatingConfig(report.investmentAdvice.rating);
  const changeColor = getChangeColor(report.marketData.changePercent);

  return (
    <Modal
      title={null}
      open={visible}
      onCancel={onClose}
      footer={null}
      width={1000}
      destroyOnClose
      style={{ top: 20 }}
      styles={{ body: { padding: 0, maxHeight: '85vh', overflow: 'auto' } }}
    >
      {/* 研报内容 - 可用于打印 */}
      <div ref={reportRef} className="research-report" style={{ padding: '32px 40px' }}>
        {/* ===== 封面头部 ===== */}
        <div style={{ borderBottom: '3px solid #1677ff', paddingBottom: 20, marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <Text type="secondary" style={{ letterSpacing: 4, fontSize: 13 }}>
                投资研究报告
              </Text>
              <Title level={2} style={{ margin: '8px 0', fontSize: 28 }}>
                {report.company.name}（{report.company.code}）
              </Title>
              <Text type="secondary">{report.company.fullName}</Text>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div
                style={{
                  width: 100,
                  height: 100,
                  borderRadius: '50%',
                  background: ratingCfg.bgColor,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: `3px solid ${ratingCfg.color}`,
                }}
              >
                <Text style={{ fontSize: 28, fontWeight: 'bold', color: ratingCfg.color }}>
                  {ratingCfg.text}
                </Text>
                <Text style={{ fontSize: 11, color: ratingCfg.color }}>投资评级</Text>
              </div>
            </div>
          </div>

          {/* 关键行情数字 */}
          <Row gutter={16} style={{ marginTop: 20 }}>
            <Col span={6}>
              <Card size="small" styles={{ body: { padding: 12 } }}>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  最新价
                </Text>
                <br />
                <Text strong style={{ fontSize: 22, color: changeColor }}>
                  {formatNumber(report.marketData.price)}
                </Text>
              </Card>
            </Col>
            <Col span={6}>
              <Card size="small" styles={{ body: { padding: 12 } }}>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  涨跌幅
                </Text>
                <br />
                <Text strong style={{ fontSize: 22, color: changeColor }}>
                  {report.marketData.changePercent > 0 ? '+' : ''}
                  {report.marketData.changePercent.toFixed(2)}%
                  {report.marketData.changePercent > 0 ? (
                    <RiseOutlined style={{ marginLeft: 4 }} />
                  ) : (
                    <FallOutlined style={{ marginLeft: 4 }} />
                  )}
                </Text>
              </Card>
            </Col>
            <Col span={6}>
              <Card size="small" styles={{ body: { padding: 12 } }}>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  市盈率
                </Text>
                <br />
                <Text strong style={{ fontSize: 22 }}>
                  {report.marketData.pe > 0 ? report.marketData.pe.toFixed(1) : '亏损'}
                </Text>
              </Card>
            </Col>
            <Col span={6}>
              <Card size="small" styles={{ body: { padding: 12 } }}>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  总市值(亿)
                </Text>
                <br />
                <Text strong style={{ fontSize: 22 }}>
                  {report.marketData.totalMarketCap
                    ? (report.marketData.totalMarketCap / 1e8).toFixed(0)
                    : '--'}
                </Text>
              </Card>
            </Col>
          </Row>
        </div>

        {/* ===== 公司概况 ===== */}
        <div style={{ marginBottom: 24 }}>
          <Title level={4} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <BankOutlined /> 公司概况
          </Title>
          <Descriptions size="small" column={2} bordered>
            <Descriptions.Item label="公司全称">{report.company.fullName}</Descriptions.Item>
            <Descriptions.Item label="所属行业">
              <Tag color="blue">{report.company.industry}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="主营业务" span={2}>
              {report.company.business || '--'}
            </Descriptions.Item>
            <Descriptions.Item label="上市日期">{report.company.listDate}</Descriptions.Item>
            <Descriptions.Item label="股票代码">{report.company.code}</Descriptions.Item>
          </Descriptions>
        </div>

        <Divider />

        {/* ===== 技术面分析 ===== */}
        <div style={{ marginBottom: 24 }}>
          <Title level={4} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <LineChartOutlined /> 技术面分析
          </Title>
          <Row gutter={16}>
            <Col span={12}>
              <Descriptions size="small" column={1} bordered>
                <Descriptions.Item label="MA5">
                  {formatNumber(report.technicalAnalysis.ma5)}
                </Descriptions.Item>
                <Descriptions.Item label="MA10">
                  {formatNumber(report.technicalAnalysis.ma10)}
                </Descriptions.Item>
                <Descriptions.Item label="MA20">
                  {formatNumber(report.technicalAnalysis.ma20)}
                </Descriptions.Item>
                <Descriptions.Item label="MA60">
                  {formatNumber(report.technicalAnalysis.ma60)}
                </Descriptions.Item>
              </Descriptions>
            </Col>
            <Col span={12}>
              <Descriptions size="small" column={1} bordered>
                <Descriptions.Item label="支撑位">
                  <Text style={{ color: '#3f8600' }}>
                    {formatNumber(report.technicalAnalysis.supportLevel)}
                  </Text>
                </Descriptions.Item>
                <Descriptions.Item label="阻力位">
                  <Text style={{ color: '#cf1322' }}>
                    {formatNumber(report.technicalAnalysis.resistanceLevel)}
                  </Text>
                </Descriptions.Item>
                <Descriptions.Item label="趋势判断">
                  <Tag
                    color={
                      report.technicalAnalysis.trend.includes('多头')
                        ? 'red'
                        : report.technicalAnalysis.trend.includes('空头')
                        ? 'green'
                        : 'default'
                    }
                  >
                    {report.technicalAnalysis.trend}
                  </Tag>
                </Descriptions.Item>
                <Descriptions.Item label="量能判断">
                  {report.technicalAnalysis.volume}
                </Descriptions.Item>
              </Descriptions>
            </Col>
          </Row>
          <Paragraph style={{ marginTop: 12, padding: 12, background: '#1f1f1f', borderRadius: 6, whiteSpace: 'pre-line', lineHeight: 1.8 }}>
            {report.technicalAnalysis.analysis}
          </Paragraph>
        </div>

        <Divider />

        {/* ===== 财务分析 ===== */}
        <div style={{ marginBottom: 24 }}>
          <Title level={4} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ThunderboltOutlined /> 财务分析
          </Title>
          <Row gutter={16}>
            <Col span={8}>
              <Card size="small" styles={{ body: { padding: 16, textAlign: 'center' } }}>
                <Text type="secondary">估值水平</Text>
                <br />
                <Text strong style={{ fontSize: 16 }}>
                  {report.marketData.pe > 0 ? `PE ${report.marketData.pe.toFixed(1)}x` : '亏损'}
                </Text>
                <Progress
                  percent={Math.min((report.marketData.pe / 60) * 100, 100)}
                  showInfo={false}
                  strokeColor={report.marketData.pe > 40 ? '#fa8c16' : '#52c41a'}
                  size="small"
                  style={{ marginTop: 8 }}
                />
              </Card>
            </Col>
            <Col span={8}>
              <Card size="small" styles={{ body: { padding: 16, textAlign: 'center' } }}>
                <Text type="secondary">换手率</Text>
                <br />
                <Text strong style={{ fontSize: 16 }}>
                  {report.marketData.turnoverRate.toFixed(1)}%
                </Text>
                <Progress
                  percent={Math.min(report.marketData.turnoverRate * 5, 100)}
                  showInfo={false}
                  strokeColor={
                    report.marketData.turnoverRate > 10 ? '#cf1322' : '#1677ff'
                  }
                  size="small"
                  style={{ marginTop: 8 }}
                />
              </Card>
            </Col>
            <Col span={8}>
              <Card size="small" styles={{ body: { padding: 16, textAlign: 'center' } }}>
                <Text type="secondary">总市值</Text>
                <br />
                <Text strong style={{ fontSize: 16 }}>
                  {report.marketData.totalMarketCap
                    ? (report.marketData.totalMarketCap / 1e8).toFixed(0) + '亿'
                    : '--'}
                </Text>
              </Card>
            </Col>
          </Row>
          <Paragraph style={{ marginTop: 12, padding: 12, background: '#1f1f1f', borderRadius: 6, whiteSpace: 'pre-line', lineHeight: 1.8 }}>
            {report.financialAnalysis.analysis}
          </Paragraph>
        </div>

        <Divider />

        {/* ===== 行业分析 ===== */}
        <div style={{ marginBottom: 24 }}>
          <Title level={4} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <BankOutlined /> 行业分析 —— {report.industryAnalysis.sector}
          </Title>
          <Paragraph style={{ padding: 12, background: '#1f1f1f', borderRadius: 6, whiteSpace: 'pre-line', lineHeight: 1.8 }}>
            {report.industryAnalysis.analysis}
          </Paragraph>

          <Row gutter={16}>
            <Col span={12}>
              <Card
                title="核心驱动因素"
                size="small"
                styles={{ header: { background: '#1a3a1a', color: '#52c41a' } }}
              >
                <List
                  size="small"
                  dataSource={report.industryAnalysis.drivers}
                  renderItem={(item) => (
                    <List.Item style={{ padding: '4px 0', borderBottom: 'none' }}>
                      <Text style={{ fontSize: 13 }}>✅ {item}</Text>
                    </List.Item>
                  )}
                />
              </Card>
            </Col>
            <Col span={12}>
              <Card
                title="潜在风险因素"
                size="small"
                styles={{ header: { background: '#3a1a1a', color: '#cf1322' } }}
              >
                <List
                  size="small"
                  dataSource={report.industryAnalysis.risks}
                  renderItem={(item) => (
                    <List.Item style={{ padding: '4px 0', borderBottom: 'none' }}>
                      <Text style={{ fontSize: 13 }}>⚠️ {item}</Text>
                    </List.Item>
                  )}
                />
              </Card>
            </Col>
          </Row>
        </div>

        <Divider />

        {/* ===== 投资建议 ===== */}
        <div style={{ marginBottom: 24 }}>
          <Title level={4} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <StarFilled style={{ color: '#faad14' }} /> 投资建议
          </Title>
          <Card
            style={{
              borderLeft: `4px solid ${ratingCfg.color}`,
              background: ratingCfg.bgColor,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <Text strong style={{ fontSize: 20, color: ratingCfg.color }}>
                  评级：{ratingCfg.text}
                </Text>
                <br />
                <Text type="secondary">
                  目标价：{report.investmentAdvice.targetPrice}元 ｜
                  投资周期：{report.investmentAdvice.investmentHorizon}
                </Text>
              </div>
              <div style={{ textAlign: 'center' }}>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  综合评分
                </Text>
                <br />
                <Text strong style={{ fontSize: 24, color: ratingCfg.color }}>
                  {report.investmentAdvice.rating === 'buy'
                    ? '85'
                    : report.investmentAdvice.rating === 'overweight'
                    ? '70'
                    : report.investmentAdvice.rating === 'hold'
                    ? '55'
                    : report.investmentAdvice.rating === 'underweight'
                    ? '35'
                    : '20'}
                  /100
                </Text>
              </div>
            </div>
            <Divider style={{ margin: '12px 0' }} />
            <Paragraph style={{ fontSize: 15, lineHeight: 1.8, whiteSpace: 'pre-line' }}>
              {report.investmentAdvice.summary}
            </Paragraph>
            <Text strong>关键关注点：</Text>
            <List
              size="small"
              dataSource={report.investmentAdvice.keyPoints}
              renderItem={(item, idx) => (
                <List.Item style={{ padding: '2px 0', borderBottom: 'none' }}>
                  <Text style={{ fontSize: 13 }}>
                    {idx + 1}. {item}
                  </Text>
                </List.Item>
              )}
            />
          </Card>
        </div>

        <Divider />

        {/* ===== 风险提示 ===== */}
        <div style={{ marginBottom: 24 }}>
          <Title level={4} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <WarningOutlined style={{ color: '#faad14' }} /> 风险提示
          </Title>
          <Alert
            message={`综合风险等级：${report.riskWarnings.level}`}
            type={report.riskWarnings.level === '中高' ? 'warning' : 'info'}
            showIcon
            style={{ marginBottom: 12 }}
          />
          <List
            itemLayout="horizontal"
            dataSource={report.riskWarnings.factors}
            renderItem={(item) => (
              <List.Item>
                <List.Item.Meta
                  avatar={
                    <WarningOutlined
                      style={{ fontSize: 18, color: '#faad14', marginTop: 4 }}
                    />
                  }
                  title={<Text strong>{item.title}</Text>}
                  description={
                    <Text type="secondary" style={{ fontSize: 13 }}>
                      {item.description}
                    </Text>
                  }
                />
              </List.Item>
            )}
          />
        </div>

        {/* ===== 免责声明 ===== */}
        <Divider />
        <div
          style={{
            padding: 12,
            background: '#1f1f1f',
            borderRadius: 6,
            textAlign: 'center',
          }}
        >
          <Text type="secondary" style={{ fontSize: 11 }}>
            ⚠️ 免责声明：本研报由系统自动生成，基于公开市场数据进行分析，仅供参考，不构成任何投资建议。
            <br />
            投资有风险，入市需谨慎。报告生成时间：{report.generatedAt}
          </Text>
        </div>
      </div>

      {/* 底部按钮 */}
      <div
        style={{
          padding: '12px 40px',
          borderTop: '1px solid #1f1f1f',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Text type="secondary" style={{ fontSize: 12 }}>
          生成时间：{report.generatedAt}
        </Text>
        <Space>
          <Button icon={<PrinterOutlined />} onClick={handlePrint}>
            打印
          </Button>
          <Button icon={<DownloadOutlined />} onClick={handleExportPDF}>
            导出PDF
          </Button>
          <Button type="primary" onClick={onClose}>
            关闭
          </Button>
        </Space>
      </div>
    </Modal>
  );
}
