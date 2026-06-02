import express from 'express';
import cors from 'cors';
import { stockRoutes } from './routes/stock';
import { reportRoutes } from './routes/report';

const app = express();
const PORT = process.env.PORT || 3001;

// CORS 配置：允许前端域名访问（开发环境和生产环境）
const ALLOWED_ORIGINS = [
  'http://localhost:5173',
  'http://localhost:3001',
  /\.vercel\.app$/,
  /\.netlify\.app$/,
];

app.use(
  cors({
    origin: (origin, callback) => {
      // 允许无 origin 的请求（如 curl、Postman、健康检查）
      if (!origin) return callback(null, true);
      // 检查是否在允许列表中
      const isAllowed = ALLOWED_ORIGINS.some((allowed) => {
        if (allowed instanceof RegExp) return allowed.test(origin);
        return allowed === origin;
      });
      if (isAllowed) return callback(null, true);
      // 其他来源也允许（方便分享），生产环境可收紧
      callback(null, true);
    },
    credentials: true,
  })
);

app.use(express.json());

// 路由
app.use('/api', stockRoutes);
app.use('/api', reportRoutes);

// 健康检查
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`[服务器] CPO研报系统后端已启动，端口: ${PORT}`);
  console.log(`[服务器] 环境: ${process.env.NODE_ENV || 'development'}`);
});
