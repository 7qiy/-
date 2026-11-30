/**
 * 姓名：董琦媛 | 学号：24001010728 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 用户接口：注册、登录（返回 token）、个人中心（需 token）
 */
const DongExpress = require('express');
const DongCrypto = require('crypto');
const DongDb = require('../utils/DongDb');

const DongRouter = DongExpress.Router();

// 简易 token 存储：{ DongToken: { DongUserId, DongUsername } }
const DongTokenStore = {};

function DongMd5(DongText) {
  return DongCrypto.createHash('md5').update(DongText).digest('hex');
}

function DongCreateToken(DongUserId, DongUsername) {
  const DongToken =
    'tok_' +
    DongCrypto.randomBytes(16).toString('hex');
  DongTokenStore[DongToken] = { DongUserId: DongUserId, DongUsername: DongUsername };
  return DongToken;
}

// 从请求头解析 token
function DongParseToken(DongReq) {
  const DongAuth = DongReq.headers.authorization || '';
  const DongToken = DongAuth.replace(/^Bearer\s+/i, '');
  return DongTokenStore[DongToken] || null;
}

// 注册中间件：校验 token，未登录返回 401
function DongRequireAuth(DongReq, DongRes, DongNext) {
  const DongUser = DongParseToken(DongReq);
  if (!DongUser) {
    return DongRes.json({ code: 401, msg: '未登录，请先登录', data: null });
  }
  DongReq.DongUser = DongUser;
  DongNext();
}

// POST /api/user/register
DongRouter.post('/user/register', async function (DongReq, DongRes) {
  const { DongUsername, DongPassword, DongNickname, DongPhone } = DongReq.body || {};

  if (!DongUsername || !DongPassword) {
    return DongRes.json({ code: 400, msg: '用户名和密码不能为空', data: null });
  }
  if (DongUsername.length < 3 || DongUsername.length > 20) {
    return DongRes.json({ code: 400, msg: '用户名长度需在 3-20 位之间', data: null });
  }
  if (DongPassword.length < 6) {
    return DongRes.json({ code: 400, msg: '密码长度至少 6 位', data: null });
  }

  try {
    const DongExist = await DongDb.DongQuery('SELECT DongId FROM DongUser WHERE DongUsername = ?', [DongUsername]);
    if (DongExist.length > 0) {
      return DongRes.json({ code: 409, msg: '用户名已被注册', data: null });
    }

    await DongDb.DongQuery(
      'INSERT INTO DongUser (DongUsername, DongPasswordHash, DongNickname, DongPhone) VALUES (?, ?, ?, ?)',
      [DongUsername, DongMd5(DongPassword), DongNickname || DongUsername, DongPhone || null]
    );

    const DongRows = await DongDb.DongQuery('SELECT DongId, DongUsername, DongNickname FROM DongUser WHERE DongUsername = ?', [DongUsername]);
    return DongRes.json({ code: 0, msg: '注册成功，请登录', data: { DongUser: DongRows[0] } });
  } catch (DongError) {
    return DongRes.json({ code: 500, msg: '注册失败：' + DongError.message, data: null });
  }
});

// POST /api/user/login
DongRouter.post('/user/login', async function (DongReq, DongRes) {
  const { DongUsername, DongPassword } = DongReq.body || {};

  if (!DongUsername || !DongPassword) {
    return DongRes.json({ code: 400, msg: '用户名和密码不能为空', data: null });
  }

  try {
    const DongRows = await DongDb.DongQuery(
      'SELECT DongId, DongUsername, DongPasswordHash, DongNickname, DongPhone, DongAvatar FROM DongUser WHERE DongUsername = ?',
      [DongUsername]
    );

    if (DongRows.length === 0) {
      return DongRes.json({ code: 404, msg: '用户不存在', data: null });
    }

    const DongUser = DongRows[0];
    if (DongUser.DongPasswordHash !== DongMd5(DongPassword)) {
      return DongRes.json({ code: 401, msg: '密码错误', data: null });
    }

    const DongToken = DongCreateToken(DongUser.DongId, DongUser.DongUsername);
    delete DongUser.DongPasswordHash;

    return DongRes.json({
      code: 0,
      msg: '登录成功',
      data: { DongToken: DongToken, DongUser: DongUser },
    });
  } catch (DongError) {
    return DongRes.json({ code: 500, msg: '登录失败：' + DongError.message, data: null });
  }
});

// GET /api/user/profile （需 token）
DongRouter.get('/user/profile', DongRequireAuth, async function (DongReq, DongRes) {
  try {
    const DongRows = await DongDb.DongQuery(
      'SELECT DongId, DongUsername, DongNickname, DongPhone, DongAvatar, DongCreatedAt FROM DongUser WHERE DongId = ?',
      [DongReq.DongUser.DongUserId]
    );

    const DongGoodsCount = await DongDb.DongQuery(
      'SELECT COUNT(*) AS DongCount FROM DongGoods WHERE DongSeller = ?',
      [DongReq.DongUser.DongUsername]
    );

    return DongRes.json({
      code: 0,
      msg: '获取成功',
      data: { DongUser: DongRows[0], DongGoodsCount: DongGoodsCount[0].DongCount },
    });
  } catch (DongError) {
    return DongRes.json({ code: 500, msg: '获取失败：' + DongError.message, data: null });
  }
});

module.exports = DongRouter;
module.exports.DongRequireAuth = DongRequireAuth;
