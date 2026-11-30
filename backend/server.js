/**
 * 姓名：董琦媛 | 学号：24001010728 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 * 后端入口：Express 服务，固定端口 8728，托管 frontend 静态资源，支持跨域
 */
const DongPath = require('path');
require('dotenv').config({ path: DongPath.join(__dirname, '.env') });

const DongExpress = require('express');
const DongCors = require('cors');
const DongIndexRoute = require('./routes/DongIndexRoute');
const DongChatRoute = require('./routes/DongChatRoute');
const DongKbRoute = require('./routes/DongKbRoute');
const DongGoodsRoute = require('./routes/DongGoodsRoute');
const DongUserRoute = require('./routes/DongUserRoute');
const DongAdminRoute = require('./routes/DongAdminRoute');
const DongKnowledgeStore = require('./utils/DongKnowledgeStore');
const DongDb = require('./utils/DongDb');
const DongKnowledgeModel = require('./models/DongKnowledgeModel');

const DongApp = DongExpress();
const DongPort = 8728;
const DongFrontendPath = DongPath.join(__dirname, '..', 'frontend');

// 支持所有跨域访问
DongApp.use(DongCors());
DongApp.use(DongExpress.json());
DongApp.use(DongExpress.urlencoded({ extended: true }));

// 托管前端静态资源
DongApp.use(DongExpress.static(DongFrontendPath));

// 所有接口统一以 /api/ 为前缀
DongApp.use('/api', DongIndexRoute);
// /api/ai/chat 为实验指导书约定的对话接口，同时保留 /api/chat 兼容原有页面
DongApp.use('/api/ai', DongChatRoute);
DongApp.use('/api', DongChatRoute);
DongApp.use('/api', DongKbRoute);
DongApp.use('/api', DongGoodsRoute);
DongApp.use('/api', DongUserRoute);
DongApp.use('/api', DongAdminRoute);

// 未匹配的接口统一返回 JSON 错误
DongApp.use('/api', (DongReq, DongRes) => {
  DongRes.status(404).json({ code: 404, msg: '接口不存在', data: null });
});

DongApp.listen(DongPort, () => {
  console.log(`[DongServer] 服务已启动：http://localhost:${DongPort}`);

  // 初始化数据库表结构 -> 导入示例知识库 -> 同步文档元数据到 MySQL
  DongDb.DongEnsureSchema()
    .then(function () {
      return DongKnowledgeStore.DongSeedIfEmpty();
    })
    .then(function () {
      return DongKnowledgeModel.DongSyncDocs(DongKnowledgeStore.DongListFiles());
    })
    .catch(function (DongError) {
      console.error('[DongDb] 数据库初始化失败：', DongError.message);
    });
});
