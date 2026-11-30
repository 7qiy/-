/**
 * 姓名：董琦媛 | 学号：24001010728 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash
 * 知识库文档模型：文档元数据的落库、删除与启动同步
 */
const DongDb = require('../utils/DongDb');

// 上传或更新文档元数据
async function DongUpsertDoc(DongDoc) {
  await DongDb.DongQuery(
    'INSERT INTO DongKnowledgeDoc (DongId, DongName, DongExt, DongSize, DongChunkCount, DongStatus, DongUploadedAt) ' +
      'VALUES (?, ?, ?, ?, ?, ?, ?) ' +
      'ON DUPLICATE KEY UPDATE DongName = VALUES(DongName), DongExt = VALUES(DongExt), DongSize = VALUES(DongSize), ' +
      'DongChunkCount = VALUES(DongChunkCount), DongStatus = VALUES(DongStatus)',
    [
      DongDoc.DongId,
      DongDoc.DongName,
      DongDoc.DongExt,
      Number(DongDoc.DongSize) || 0,
      Number(DongDoc.DongChunkCount) || 0,
      DongDoc.DongStatus || 'ready',
      new Date(DongDoc.DongUploadedAt || Date.now()),
    ]
  );
}

async function DongDeleteDoc(DongId) {
  await DongDb.DongQuery('DELETE FROM DongKnowledgeDoc WHERE DongId = ?', [DongId]);
}

// 启动时把本地索引中的文档同步到数据库，保证两边一致
async function DongSyncDocs(DongFiles) {
  let DongSynced = 0;

  for (const DongFile of DongFiles) {
    try {
      await DongUpsertDoc(DongFile);
      DongSynced += 1;
    } catch (DongError) {
      console.error('[DongDb] 文档同步失败：', DongFile.DongName, DongError.message);
    }
  }

  console.log('[DongDb] 知识库文档已同步：', DongSynced, '条');
  return DongSynced;
}

module.exports = {
  DongUpsertDoc: DongUpsertDoc,
  DongDeleteDoc: DongDeleteDoc,
  DongSyncDocs: DongSyncDocs,
};
