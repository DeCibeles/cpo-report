/**
 * 格式化数字（保留2位小数）
 */
export function formatNumber(n: number, decimals: number = 2): string {
  if (n === null || n === undefined || isNaN(n)) return '--';
  return n.toFixed(decimals);
}

/**
 * 格式化涨跌幅（带+/-号）
 */
export function formatChangePercent(n: number): string {
  if (n === null || n === undefined || isNaN(n)) return '--';
  const sign = n > 0 ? '+' : '';
  return `${sign}${n.toFixed(2)}%`;
}

/**
 * 格式化金额（自动转换万/亿）
 */
export function formatAmount(n: number): string {
  if (n === null || n === undefined || isNaN(n)) return '--';
  const absN = Math.abs(n);
  if (absN >= 1e8) {
    return (n / 1e8).toFixed(2) + '亿';
  }
  if (absN >= 1e4) {
    return (n / 1e4).toFixed(2) + '万';
  }
  return n.toFixed(2);
}

/**
 * 格式化成交量
 */
export function formatVolume(n: number): string {
  if (n === null || n === undefined || isNaN(n)) return '--';
  if (n >= 1e8) return (n / 1e8).toFixed(2) + '亿手';
  if (n >= 1e4) return (n / 1e4).toFixed(2) + '万手';
  return n.toFixed(0) + '手';
}

/**
 * 格式化市值
 */
export function formatMarketCap(n: number): string {
  if (n === null || n === undefined || isNaN(n)) return '--';
  if (n >= 1e12) return (n / 1e12).toFixed(2) + '万亿';
  if (n >= 1e8) return (n / 1e8).toFixed(0) + '亿';
  return (n / 1e4).toFixed(0) + '万';
}

/**
 * 计算涨跌色：A股红涨绿跌
 */
export function getChangeColor(changePercent: number): string {
  if (changePercent > 0) return '#cf1322'; // 红色（涨）
  if (changePercent < 0) return '#3f8600'; // 绿色（跌）
  return '#8c8c8c'; // 灰色（平）
}
