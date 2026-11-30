/**
 * 姓名：董琦媛 | 学号：24001010728 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash
 * 会话与消息模型：会话创建、列表、重命名、删除，消息落库与历史查询
 */
const DongDb = require('../utils/DongDb');

function DongNewId(DongPrefix) {
  return DongPrefix + '_' + Date.now() + '_' + Math.random().toString(16).slice(2, 8);
}

// 创建会话
async function DongCreateSession(DongTitle) {
  const DongId = DongNewId('DongS');
  const DongSafeTitle = String(DongTitle || '新的对话').trim().slice(0, 40) || '新的对话';

  await DongDb.DongQuery(
    'INSERT INTO DongSession (DongId, DongTitle, DongStatus, DongMessageCount) VALUES (?, ?, ?, 0)',
    [DongId, DongSafeTitle, 'active']
  );

  return DongGetSession(DongId);
}

async function DongGetSession(DongId) {
  const DongRows = await DongDb.DongQuery(
    'SELECT DongId, DongTitle, DongStatus, DongMessageCount, DongSummary, DongCreatedAt, DongUpdatedAt FROM DongSession WHERE DongId = ?',
    [DongId]
  );
  return DongRows[0] || null;
}

// 会话列表：最近更新的在前
async function DongListSessions() {
  return DongDb.DongQuery(
    'SELECT DongId, DongTitle, DongStatus, DongMessageCount, DongCreatedAt, DongUpdatedAt FROM DongSession ORDER BY DongUpdatedAt DESC'
  );
}

async function DongRenameSession(DongId, DongTitle) {
  const DongResult = await DongDb.DongQuery(
    'UPDATE DongSession SET DongTitle = ?, DongUpdatedAt = NOW(3) WHERE DongId = ?',
    [String(DongTitle).trim().slice(0, 100), DongId]
  );
  return DongResult.affectedRows > 0;
}

// 删除会话（消息由外键级联删除）
async function DongDeleteSession(DongId) {
  const DongResult = await DongDb.DongQuery('DELETE FROM DongSession WHERE DongId = ?', [DongId]);
  return DongResult.affectedRows > 0;
}

// 刷新会话的消息条数与更新时间
async function DongRefreshSession(DongSessionId) {
  await DongDb.DongQuery(
    'UPDATE DongSession SET DongMessageCount = (SELECT COUNT(*) FROM DongMessage WHERE DongSessionId = ?), DongUpdatedAt = NOW(3) WHERE DongId = ?',
    [DongSessionId, DongSessionId]
  );
}

// 追加消息：与库中最后一条完全一致时跳过，避免前端重复提交历史造成重复落库
async function DongAppendMessage(DongSessionId, DongRole, DongContent) {
  const DongText = String(DongContent || '').trim();

  if (!DongText) {
    return false;
  }

  const DongLastRows = await DongDb.DongQuery(
    'SELECT DongRole, DongContent FROM DongMessage WHERE DongSessionId = ? ORDER BY DongCreatedAt DESC LIMIT 1',
    [DongSessionId]
  );

  if (
    DongLastRows.length &&
    DongLastRows[0].DongRole === DongRole &&
    DongLastRows[0].DongContent === DongText
  ) {
    return false;
  }

  await DongDb.DongQuery(
    'INSERT INTO DongMessage (DongId, DongSessionId, DongRole, DongContent, DongCreatedAt) VALUES (?, ?, ?, ?, NOW(3))',
    [DongNewId('DongM'), DongSessionId, DongRole, DongText]
  );
  await DongRefreshSession(DongSessionId);
  return true;
}

// 历史消息：按时间正序
async function DongListMessages(DongSessionId) {
  return DongDb.DongQuery(
    'SELECT DongId, DongSessionId, DongRole, DongContent, DongCreatedAt FROM DongMessage WHERE DongSessionId = ? ORDER BY DongCreatedAt ASC',
    [DongSessionId]
  );
}

module.exports = {
  DongCreateSession: DongCreateSession,
  DongGetSession: DongGetSession,
  DongListSessions: DongListSessions,
  DongRenameSession: DongRenameSession,
  DongDeleteSession: DongDeleteSession,
  DongAppendMessage: DongAppendMessage,
  DongListMessages: DongListMessages,
};
