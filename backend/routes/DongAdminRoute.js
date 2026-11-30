/**
 * 姓名：董琦媛 | 学号：24001010728 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 后台管理接口：商品 / 分类 / 用户 三实体 CRUD + 搜索分页 + 仪表盘统计
 * 所有 /api/admin/* 接口都需携带 token，否则返回 401
 */
const DongExpress = require('express');
const DongUserRoute = require('./DongUserRoute');
const DongDb = require('../utils/DongDb');

const DongRouter = DongExpress.Router();

// 统一鉴权
DongRouter.use('/admin', DongUserRoute.DongRequireAuth);

// ---------- 商品管理 ----------
// GET /api/admin/goods/list?page=1&size=6&kw=
DongRouter.get('/admin/goods/list', async function (DongReq, DongRes) {
  const DongPage = Math.max(1, parseInt(DongReq.query.page) || 1);
  const DongSize = Math.min(50, Math.max(1, parseInt(DongReq.query.size) || 6));
  const DongKw = (DongReq.query.kw || '').trim();
  let DongWhere = ' WHERE 1=1 ';
  const DongParams = [];

  if (DongKw) {
    DongWhere += ' AND g.DongTitle LIKE ? ';
    DongParams.push('%' + DongKw + '%');
  }

  try {
    const DongCount = await DongDb.DongQuery('SELECT COUNT(*) AS DongTotal FROM DongGoods g ' + DongWhere, DongParams);
    const DongList = await DongDb.DongQuery(
      'SELECT g.*, c.DongName AS DongCategoryName FROM DongGoods g ' +
        'LEFT JOIN DongCategory c ON g.DongCategoryId = c.DongId ' +
        DongWhere +
        ' ORDER BY g.DongId DESC LIMIT ? OFFSET ?',
      DongParams.concat([DongSize, (DongPage - 1) * DongSize])
    );
    return DongRes.json({ code: 0, msg: '获取成功', data: { DongTotal: DongCount[0].DongTotal, DongPage: DongPage, DongSize: DongSize, DongList: DongList } });
  } catch (DongError) {
    return DongRes.json({ code: 500, msg: '查询失败：' + DongError.message, data: null });
  }
});

// POST /api/admin/goods/add
DongRouter.post('/admin/goods/add', async function (DongReq, DongRes) {
  const { DongTitle, DongCategoryId, DongPrice, DongCondition, DongDescription, DongSeller } = DongReq.body || {};
  if (!DongTitle || !DongCategoryId) {
    return DongRes.json({ code: 400, msg: '标题和分类不能为空', data: null });
  }
  try {
    await DongDb.DongQuery(
      'INSERT INTO DongGoods (DongTitle, DongCategoryId, DongPrice, DongCondition, DongDescription, DongSeller, DongImage) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [DongTitle, DongCategoryId, DongPrice || 0, DongCondition || '全新', DongDescription || '', DongSeller || 'admin', 'images/goods-default.jpg']
    );
    return DongRes.json({ code: 0, msg: '新增成功', data: null });
  } catch (DongError) {
    return DongRes.json({ code: 500, msg: '新增失败：' + DongError.message, data: null });
  }
});

// PUT /api/admin/goods/update
DongRouter.put('/admin/goods/update', async function (DongReq, DongRes) {
  const { DongId, DongTitle, DongCategoryId, DongPrice, DongCondition, DongDescription } = DongReq.body || {};
  if (!DongId) {
    return DongRes.json({ code: 400, msg: 'id 不能为空', data: null });
  }
  try {
    await DongDb.DongQuery(
      'UPDATE DongGoods SET DongTitle=?, DongCategoryId=?, DongPrice=?, DongCondition=?, DongDescription=? WHERE DongId=?',
      [DongTitle, DongCategoryId, DongPrice, DongCondition, DongDescription, DongId]
    );
    return DongRes.json({ code: 0, msg: '修改成功', data: null });
  } catch (DongError) {
    return DongRes.json({ code: 500, msg: '修改失败：' + DongError.message, data: null });
  }
});

// DELETE /api/admin/goods/delete?id=
DongRouter.delete('/admin/goods/delete', async function (DongReq, DongRes) {
  const DongId = parseInt(DongReq.query.id);
  if (!DongId) {
    return DongRes.json({ code: 400, msg: 'id 不能为空', data: null });
  }
  try {
    await DongDb.DongQuery('DELETE FROM DongGoods WHERE DongId = ?', [DongId]);
    return DongRes.json({ code: 0, msg: '删除成功', data: null });
  } catch (DongError) {
    return DongRes.json({ code: 500, msg: '删除失败：' + DongError.message, data: null });
  }
});

// ---------- 分类管理 ----------
DongRouter.get('/admin/category/list', async function (DongReq, DongRes) {
  try {
    const DongList = await DongDb.DongQuery(
      'SELECT c.*, (SELECT COUNT(*) FROM DongGoods g WHERE g.DongCategoryId = c.DongId) AS DongGoodsCount FROM DongCategory c ORDER BY c.DongSort ASC'
    );
    return DongRes.json({ code: 0, msg: '获取成功', data: { DongList: DongList } });
  } catch (DongError) {
    return DongRes.json({ code: 500, msg: '查询失败：' + DongError.message, data: null });
  }
});

DongRouter.post('/admin/category/add', async function (DongReq, DongRes) {
  const { DongName, DongIcon, DongSort } = DongReq.body || {};
  if (!DongName) {
    return DongRes.json({ code: 400, msg: '分类名不能为空', data: null });
  }
  try {
    await DongDb.DongQuery('INSERT INTO DongCategory (DongName, DongIcon, DongSort) VALUES (?, ?, ?)', [DongName, DongIcon || '', DongSort || 0]);
    return DongRes.json({ code: 0, msg: '新增成功', data: null });
  } catch (DongError) {
    return DongRes.json({ code: 500, msg: '新增失败：' + DongError.message, data: null });
  }
});

DongRouter.put('/admin/category/update', async function (DongReq, DongRes) {
  const { DongId, DongName, DongIcon, DongSort } = DongReq.body || {};
  if (!DongId) {
    return DongRes.json({ code: 400, msg: 'id 不能为空', data: null });
  }
  try {
    await DongDb.DongQuery('UPDATE DongCategory SET DongName=?, DongIcon=?, DongSort=? WHERE DongId=?', [DongName, DongIcon, DongSort, DongId]);
    return DongRes.json({ code: 0, msg: '修改成功', data: null });
  } catch (DongError) {
    return DongRes.json({ code: 500, msg: '修改失败：' + DongError.message, data: null });
  }
});

DongRouter.delete('/admin/category/delete', async function (DongReq, DongRes) {
  const DongId = parseInt(DongReq.query.id);
  if (!DongId) {
    return DongRes.json({ code: 400, msg: 'id 不能为空', data: null });
  }
  try {
    await DongDb.DongQuery('DELETE FROM DongCategory WHERE DongId = ?', [DongId]);
    return DongRes.json({ code: 0, msg: '删除成功', data: null });
  } catch (DongError) {
    return DongRes.json({ code: 500, msg: '删除失败：' + DongError.message, data: null });
  }
});

// ---------- 用户管理 ----------
DongRouter.get('/admin/user/list', async function (DongReq, DongRes) {
  const DongPage = Math.max(1, parseInt(DongReq.query.page) || 1);
  const DongSize = Math.min(50, Math.max(1, parseInt(DongReq.query.size) || 6));
  const DongKw = (DongReq.query.kw || '').trim();
  let DongWhere = ' WHERE 1=1 ';
  const DongParams = [];
  if (DongKw) {
    DongWhere += ' AND (DongUsername LIKE ? OR DongNickname LIKE ?) ';
    DongParams.push('%' + DongKw + '%', '%' + DongKw + '%');
  }
  try {
    const DongCount = await DongDb.DongQuery('SELECT COUNT(*) AS DongTotal FROM DongUser ' + DongWhere, DongParams);
    const DongList = await DongDb.DongQuery(
      'SELECT DongId, DongUsername, DongNickname, DongPhone, DongCreatedAt FROM DongUser ' + DongWhere + ' ORDER BY DongId DESC LIMIT ? OFFSET ?',
      DongParams.concat([DongSize, (DongPage - 1) * DongSize])
    );
    return DongRes.json({ code: 0, msg: '获取成功', data: { DongTotal: DongCount[0].DongTotal, DongPage: DongPage, DongSize: DongSize, DongList: DongList } });
  } catch (DongError) {
    return DongRes.json({ code: 500, msg: '查询失败：' + DongError.message, data: null });
  }
});

DongRouter.delete('/admin/user/delete', async function (DongReq, DongRes) {
  const DongId = parseInt(DongReq.query.id);
  if (!DongId) {
    return DongRes.json({ code: 400, msg: 'id 不能为空', data: null });
  }
  try {
    await DongDb.DongQuery('DELETE FROM DongUser WHERE DongId = ?', [DongId]);
    return DongRes.json({ code: 0, msg: '删除成功', data: null });
  } catch (DongError) {
    return DongRes.json({ code: 500, msg: '删除失败：' + DongError.message, data: null });
  }
});

// ---------- 仪表盘统计 ----------
// GET /api/admin/stat/overview
DongRouter.get('/admin/stat/overview', async function (DongReq, DongRes) {
  try {
    const DongGoodsTotal = (await DongDb.DongQuery('SELECT COUNT(*) AS c FROM DongGoods'))[0].c;
    const DongUserTotal = (await DongDb.DongQuery('SELECT COUNT(*) AS c FROM DongUser'))[0].c;
    const DongCategoryTotal = (await DongDb.DongQuery('SELECT COUNT(*) AS c FROM DongCategory'))[0].c;

    // 分类商品数量
    const DongCategoryStats = await DongDb.DongQuery(
      'SELECT c.DongName AS DongName, COUNT(g.DongId) AS DongCount FROM DongCategory c ' +
        'LEFT JOIN DongGoods g ON g.DongCategoryId = c.DongId GROUP BY c.DongId ORDER BY c.DongSort ASC'
    );

    // 近 7 天新增商品
    const DongDailyStats = await DongDb.DongQuery(
      "SELECT DATE(DongCreatedAt) AS DongDate, COUNT(*) AS DongCount FROM DongGoods " +
        "WHERE DongCreatedAt >= DATE_SUB(CURDATE(), INTERVAL 6 DAY) " +
        "GROUP BY DATE(DongCreatedAt) ORDER BY DongDate ASC"
    );

    return DongRes.json({
      code: 0,
      msg: '获取成功',
      data: {
        DongGoodsTotal: DongGoodsTotal,
        DongUserTotal: DongUserTotal,
        DongCategoryTotal: DongCategoryTotal,
        DongCategoryStats: DongCategoryStats,
        DongDailyStats: DongDailyStats,
      },
    });
  } catch (DongError) {
    return DongRes.json({ code: 500, msg: '查询失败：' + DongError.message, data: null });
  }
});

module.exports = DongRouter;
