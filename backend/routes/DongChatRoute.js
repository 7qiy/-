/**
 * 姓名：董琦媛 | 学号：24001010728 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash
 * AI 聊天接口：在线客服多轮对话（落库）、会话列表、重命名、删除与历史回放
 * API Key 仅保存在后端 .env
 */
const DongExpress = require('express');
const DongAi = require('../utils/DongAiClient');
const DongChatModel = require('../models/DongChatModel');

const DongRouter = DongExpress.Router();

const DongSystemPrompt =
  '你是闲鱼二手交易平台的在线客服，负责解答用户关于闲置发布、商品搜索、交易流程、物流配送、退款售后等问题。请使用中文友好、简洁、专业地回答，回答只围绕闲鱼平台业务，不要提及淘宝、天猫等其他平台；遇到无法确认的平台规则或纠纷，说明会为用户转接人工客服，不要编造官方规则。';
const DongHistoryLimit = 20;

// 校验并整理前端传来的历史消息
function DongNormalizeMessages(DongRawMessages) {
  if (!Array.isArray(DongRawMessages)) {
    return [];
  }

  return DongRawMessages
    .filter(function (DongItem) {
      return (
        DongItem &&
        (DongItem.role === 'user' || DongItem.role === 'assistant') &&
        typeof DongItem.content === 'string' &&
        DongItem.content.trim() !== ''
      );
    })
    .slice(-DongHistoryLimit)
    .map(function (DongItem) {
      return { role: DongItem.role, content: DongItem.content };
    });
}

// 用首条用户消息生成会话标题
function DongBuildTitle(DongText) {
  const DongClean = String(DongText || '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!DongClean) {
    return '新的对话';
  }

  return DongClean.length > 20 ? DongClean.slice(0, 20) + '…' : DongClean;
}

// POST /api/ai/chat（兼容 /api/chat）发送对话消息并返回 AI 回复，同时落库
DongRouter.post('/chat', async function (DongReq, DongRes) {
  const DongMessages = DongNormalizeMessages(DongReq.body && DongReq.body.messages);

  if (DongMessages.length === 0) {
    return DongRes.json({ code: 400, msg: 'messages 不能为空', data: null });
  }

  const DongSessionIdInput = String((DongReq.body && DongReq.body.DongSessionId) || '').trim();
  const DongLastMessage = DongMessages[DongMessages.length - 1];
  const DongLastUser = DongLastMessage.role === 'user' ? DongLastMessage : null;

  let DongSession = null;

  try {
    if (DongSessionIdInput) {
      DongSession = await DongChatModel.DongGetSession(DongSessionIdInput);
    }

    if (!DongSession) {
      DongSession = await DongChatModel.DongCreateSession(
        DongBuildTitle(DongLastUser ? DongLastUser.content : '')
      );
    }

    // 用户消息落库（重复提交的历史消息会被模型层自动跳过）
    if (DongLastUser) {
      await DongChatModel.DongAppendMessage(DongSession.DongId, 'user', DongLastUser.content);
    }
  } catch (DongDbError) {
    console.error('[DongChat] 会话记录保存失败：', DongDbError.message);
    return DongRes.json({
      code: 500,
      msg: '会话记录保存失败：' + DongDbError.message,
      data: null,
    });
  }

  const DongPayload = [{ role: 'system', content: DongSystemPrompt }].concat(DongMessages);

  try {
    const DongResult = await DongAi.DongChatCompletion(DongPayload);

    try {
      await DongChatModel.DongAppendMessage(DongSession.DongId, 'assistant', DongResult.DongReply);
      DongSession = (await DongChatModel.DongGetSession(DongSession.DongId)) || DongSession;
    } catch (DongDbError) {
      console.error('[DongChat] AI 回复落库失败：', DongDbError.message);
    }

    return DongRes.json({
      code: 0,
      msg: '请求成功',
      data: {
        reply: DongResult.DongReply,
        model: DongResult.DongModel,
        DongSessionId: DongSession.DongId,
        DongSessionTitle: DongSession.DongTitle,
        DongMessageCount: DongSession.DongMessageCount,
        // 返回实际发送给大模型的完整 messages，便于在浏览器控制台留存证据
        DongRequestMessages: DongPayload,
      },
    });
  } catch (DongError) {
    return DongRes.json({
      code: DongError.DongCode || 500,
      msg: DongError.message,
      // 失败时仍返回会话 ID，便于前端在同一会话中重试
      data: { DongSessionId: DongSession.DongId },
    });
  }
});

// GET /api/ai/chat/sessions 会话列表
DongRouter.get('/chat/sessions', async function (DongReq, DongRes) {
  try {
    const DongSessions = await DongChatModel.DongListSessions();
    return DongRes.json({ code: 0, msg: '获取成功', data: { DongSessions: DongSessions } });
  } catch (DongError) {
    return DongRes.json({ code: 500, msg: '会话列表获取失败：' + DongError.message, data: null });
  }
});

// GET /api/ai/chat/sessions/:DongSessionId/messages 历史消息回放
DongRouter.get('/chat/sessions/:DongSessionId/messages', async function (DongReq, DongRes) {
  try {
    const DongSession = await DongChatModel.DongGetSession(DongReq.params.DongSessionId);

    if (!DongSession) {
      return DongRes.json({ code: 404, msg: '会话不存在', data: null });
    }

    const DongMessages = await DongChatModel.DongListMessages(DongSession.DongId);
    return DongRes.json({
      code: 0,
      msg: '获取成功',
      data: { DongSession: DongSession, DongMessages: DongMessages },
    });
  } catch (DongError) {
    return DongRes.json({ code: 500, msg: '历史消息获取失败：' + DongError.message, data: null });
  }
});

// PATCH /api/ai/chat/sessions/:DongSessionId 重命名会话
DongRouter.patch('/chat/sessions/:DongSessionId', async function (DongReq, DongRes) {
  const DongTitle = String((DongReq.body && DongReq.body.title) || '').trim();

  if (!DongTitle) {
    return DongRes.json({ code: 400, msg: 'title 不能为空', data: null });
  }

  try {
    const DongUpdated = await DongChatModel.DongRenameSession(
      DongReq.params.DongSessionId,
      DongTitle
    );

    if (!DongUpdated) {
      return DongRes.json({ code: 404, msg: '会话不存在', data: null });
    }

    const DongSession = await DongChatModel.DongGetSession(DongReq.params.DongSessionId);
    return DongRes.json({ code: 0, msg: '重命名成功', data: { DongSession: DongSession } });
  } catch (DongError) {
    return DongRes.json({ code: 500, msg: '重命名失败：' + DongError.message, data: null });
  }
});

// DELETE /api/ai/chat/sessions/:DongSessionId 删除会话
DongRouter.delete('/chat/sessions/:DongSessionId', async function (DongReq, DongRes) {
  try {
    const DongRemoved = await DongChatModel.DongDeleteSession(DongReq.params.DongSessionId);

    if (!DongRemoved) {
      return DongRes.json({ code: 404, msg: '会话不存在', data: null });
    }

    return DongRes.json({ code: 0, msg: '删除成功', data: null });
  } catch (DongError) {
    return DongRes.json({ code: 500, msg: '删除失败：' + DongError.message, data: null });
  }
});

module.exports = DongRouter;
