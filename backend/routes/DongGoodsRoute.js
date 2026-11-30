/**
 * 姓名：董琦媛 | 学号：24001010728 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 商品接口：列表（分页+分类筛选）、详情（URL 传参）、搜索
 */
const DongExpress = require('express');
const DongDb = require('../utils/DongDb');

const DongRouter = DongExpress.Router();

// GET /api/goods/list?page=1&size=6&categoryId=
DongRouter.get('/goods/list', async function (DongReq, DongRes) {
  const DongPage = Math.max(1, parseInt(DongReq.query.page) || 1);
  const DongSize = Math.min(50, Math.max(1, parseInt(DongReq.query.size) || 6));
  const DongCategoryId = DongReq.query.categoryId;

  let DongWhere = ' WHERE 1=1 ';
  const DongParams = [];
  if (DongCategoryId) {
    DongWhere += ' AND g.DongCategoryId = ? ';
    DongParams.push(DongCategoryId);
  }

  try {
    const DongCountRows = await DongDb.DongQuery(
      'SELECT COUNT(*) AS DongTotal FROM DongGoods g ' + DongWhere,
      DongParams
    );
    const DongTotal = DongCountRows[0].DongTotal;

    const DongList = await DongDb.DongQuery(
      'SELECT g.*, c.DongName AS DongCategoryName FROM DongGoods g ' +
        'LEFT JOIN DongCategory c ON g.DongCategoryId = c.DongId ' +
        DongWhere +
        ' ORDER BY g.DongCreatedAt DESC, g.DongId DESC LIMIT ? OFFSET ?',
      DongParams.concat([DongSize, (DongPage - 1) * DongSize])
    );

    return DongRes.json({
      code: 0,
      msg: '获取成功',
      data: {
        DongTotal: DongTotal,
        DongPage: DongPage,
        DongSize: DongSize,
        DongList: DongList,
      },
    });
  } catch (DongError) {
    return DongRes.json({ code: 500, msg: '查询失败：' + DongError.message, data: null });
  }
});

// GET /api/goods/detail?id=3
DongRouter.get('/goods/detail', async function (DongReq, DongRes) {
  const DongId = parseInt(DongReq.query.id);
  if (!DongId) {
    return DongRes.json({ code: 400, msg: 'id 不能为空', data: null });
  }

  try {
    const DongRows = await DongDb.DongQuery(
      'SELECT g.*, c.DongName AS DongCategoryName FROM DongGoods g ' +
        'LEFT JOIN DongCategory c ON g.DongCategoryId = c.DongId ' +
        'WHERE g.DongId = ?',
      [DongId]
    );

    if (DongRows.length === 0) {
      return DongRes.json({ code: 404, msg: '商品不存在', data: null });
    }

    // 浏览量 +1（详情真实交互）
    await DongDb.DongQuery('UPDATE DongGoods SET DongViewCount = DongViewCount + 1 WHERE DongId = ?', [DongId]);
    DongRows[0].DongViewCount = Number(DongRows[0].DongViewCount) + 1;

    // 同分类推荐（最多 4 条，排除自己）
    const DongRelated = await DongDb.DongQuery(
      'SELECT DongId, DongTitle, DongPrice, DongImage FROM DongGoods ' +
        'WHERE DongCategoryId = ? AND DongId != ? ORDER BY DongViewCount DESC LIMIT 4',
      [DongRows[0].DongCategoryId, DongId]
    );

    return DongRes.json({
      code: 0,
      msg: '获取成功',
      data: { DongGoods: DongRows[0], DongRelated: DongRelated },
    });
  } catch (DongError) {
    return DongRes.json({ code: 500, msg: '查询失败：' + DongError.message, data: null });
  }
});

// GET /api/goods/search?kw=手机&page=1
DongRouter.get('/goods/search', async function (DongReq, DongRes) {
  const DongKw = (DongReq.query.kw || '').trim();
  const DongPage = Math.max(1, parseInt(DongReq.query.page) || 1);
  const DongSize = Math.min(50, Math.max(1, parseInt(DongReq.query.size) || 6));

  if (!DongKw) {
    return DongRes.json({ code: 0, msg: '获取成功', data: { DongTotal: 0, DongList: [] } });
  }

  try {
    const DongLike = '%' + DongKw + '%';
    const DongCountRows = await DongDb.DongQuery(
      'SELECT COUNT(*) AS DongTotal FROM DongGoods WHERE DongTitle LIKE ? OR DongDescription LIKE ? OR DongSeller LIKE ?',
      [DongLike, DongLike, DongLike]
    );
    const DongTotal = DongCountRows[0].DongTotal;

    const DongList = await DongDb.DongQuery(
      'SELECT g.*, c.DongName AS DongCategoryName FROM DongGoods g ' +
        'LEFT JOIN DongCategory c ON g.DongCategoryId = c.DongId ' +
        'WHERE g.DongTitle LIKE ? OR g.DongDescription LIKE ? OR g.DongSeller LIKE ? ' +
        'ORDER BY g.DongCreatedAt DESC LIMIT ? OFFSET ?',
      [DongLike, DongLike, DongLike, DongSize, (DongPage - 1) * DongSize]
    );

    return DongRes.json({
      code: 0,
      msg: '获取成功',
      data: { DongTotal: DongTotal, DongPage: DongPage, DongSize: DongSize, DongList: DongList, DongKw: DongKw },
    });
  } catch (DongError) {
    return DongRes.json({ code: 500, msg: '查询失败：' + DongError.message, data: null });
  }
});

// GET /api/category/list
DongRouter.get('/category/list', async function (DongReq, DongRes) {
  try {
    const DongRows = await DongDb.DongQuery(
      'SELECT c.*, (SELECT COUNT(*) FROM DongGoods g WHERE g.DongCategoryId = c.DongId) AS DongGoodsCount ' +
        'FROM DongCategory c ORDER BY c.DongSort ASC'
    );
    return DongRes.json({ code: 0, msg: '获取成功', data: { DongList: DongRows } });
  } catch (DongError) {
    return DongRes.json({ code: 500, msg: '查询失败：' + DongError.message, data: null });
  }
});

module.exports = DongRouter;
