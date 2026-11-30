/**
 * 姓名：董琦媛 | 学号：24001010728 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash
 * 数据库访问：MySQL 连接池、参数化查询与建表初始化
 */
const DongMysql = require('mysql2/promise');

let DongPool = null;

// 惰性创建连接池，避免启动时数据库未就绪导致服务无法运行
function DongGetPool() {
  if (!DongPool) {
    DongPool = DongMysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'DongXianyu',
      charset: 'utf8mb4',
      waitForConnections: true,
      connectionLimit: 10,
      dateStrings: true,
    });
  }
  return DongPool;
}

// 执行参数化 SQL，返回结果行
async function DongQuery(DongSql, DongParams) {
  const [DongRows] = await DongGetPool().execute(DongSql, DongParams || []);
  return DongRows;
}

// 启动时确保表结构存在（完整重建仍以 backend/Dongqy_database.md 为准）
async function DongEnsureSchema() {
  await DongQuery(
    'CREATE TABLE IF NOT EXISTS DongSession (' +
      'DongId VARCHAR(32) NOT NULL COMMENT "会话ID",' +
      'DongTitle VARCHAR(100) NOT NULL DEFAULT "新的对话" COMMENT "会话标题",' +
      'DongStatus VARCHAR(16) NOT NULL DEFAULT "active" COMMENT "会话状态",' +
      'DongMessageCount INT NOT NULL DEFAULT 0 COMMENT "消息条数",' +
      'DongSummary TEXT NULL COMMENT "早期对话压缩摘要",' +
      'DongCreatedAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),' +
      'DongUpdatedAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),' +
      'PRIMARY KEY (DongId),' +
      'KEY DongIdxSessionUpdated (DongUpdatedAt)' +
      ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT="AI 客服会话表"'
  );

  await DongQuery(
    'CREATE TABLE IF NOT EXISTS DongMessage (' +
      'DongId VARCHAR(32) NOT NULL COMMENT "消息ID",' +
      'DongSessionId VARCHAR(32) NOT NULL COMMENT "所属会话ID",' +
      'DongRole VARCHAR(16) NOT NULL COMMENT "角色",' +
      'DongContent TEXT NOT NULL COMMENT "消息内容",' +
      'DongCreatedAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),' +
      'PRIMARY KEY (DongId),' +
      'KEY DongIdxMessageSession (DongSessionId, DongCreatedAt),' +
      'CONSTRAINT DongFkMessageSession FOREIGN KEY (DongSessionId) REFERENCES DongSession (DongId) ON DELETE CASCADE' +
      ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT="AI 客服消息表"'
  );

  await DongQuery(
    'CREATE TABLE IF NOT EXISTS DongKnowledgeDoc (' +
      'DongId VARCHAR(32) NOT NULL COMMENT "文档ID",' +
      'DongName VARCHAR(255) NOT NULL COMMENT "文件名",' +
      'DongExt VARCHAR(16) NOT NULL COMMENT "扩展名",' +
      'DongSize INT NOT NULL DEFAULT 0 COMMENT "文件大小（字节）",' +
      'DongChunkCount INT NOT NULL DEFAULT 0 COMMENT "文本分块数",' +
      'DongStatus VARCHAR(16) NOT NULL DEFAULT "ready" COMMENT "解析状态",' +
      'DongUploadedAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),' +
      'PRIMARY KEY (DongId),' +
      'KEY DongIdxDocUploaded (DongUploadedAt)' +
      ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT="知识库文档表"'
  );

  console.log('[DongDb] 数据库表结构检查完成');
}

module.exports = {
  DongQuery: DongQuery,
  DongEnsureSchema: DongEnsureSchema,
};
