/**
 * 姓名：董琦媛 | 学号：24001010728 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash
 * 知识库接口：文件上传、列表、删除、基于知识库的问答（RAG）
 */
const DongExpress = require('express');
const DongMulter = require('multer');
const DongPath = require('path');
const DongFs = require('fs');
const DongKb = require('../utils/DongKnowledgeStore');
const DongAi = require('../utils/DongAiClient');
const DongKnowledgeModel = require('../models/DongKnowledgeModel');

const DongRouter = DongExpress.Router();

DongKb.DongEnsureDirs();

const DongStorage = DongMulter.diskStorage({
  destination: function (DongReq, DongFile, DongCb) {
    DongCb(null, DongKb.DongUploadDir);
  },
  filename: function (DongReq, DongFile, DongCb) {
    const DongExt = DongPath.extname(DongFile.originalname).toLowerCase();
    const DongName = 'DongDoc_' + Date.now() + '_' + Math.random().toString(16).slice(2, 8) + DongExt;
    DongCb(null, DongName);
  },
});

const DongUpload = DongMulter({
  storage: DongStorage,
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: function (DongReq, DongFile, DongCb) {
    const DongExt = DongPath.extname(DongFile.originalname).toLowerCase();
    if (DongKb.DongAllowedExt.indexOf(DongExt) === -1) {
      DongCb(new Error('不支持的文件类型：' + DongExt + '，仅支持 doc / docx / pptx / pdf / txt / md'));
      return;
    }
    DongCb(null, true);
  },
});

const DongKbSystemRole =
  '你是闲鱼二手交易平台的在线客服，负责解答用户关于闲置发布、商品搜索、交易流程、物流配送、退款售后等问题。请使用中文友好、简洁、专业地回答，只围绕闲鱼平台业务，不要提及淘宝、天猫等其他平台。遇到无法确认的问题，说明会为用户转接人工客服，不要编造平台规则。';

// POST /api/kb/upload 上传知识库文件
DongRouter.post('/kb/upload', function (DongReq, DongRes) {
  DongUpload.single('file')(DongReq, DongRes, async function (DongUploadError) {
    if (DongUploadError) {
      const DongMsg =
        DongUploadError.code === 'LIMIT_FILE_SIZE'
          ? '文件超过 20MB 限制'
          : DongUploadError.message || '上传失败';
      return DongRes.json({ code: 400, msg: DongMsg, data: null });
    }

    const DongFile = DongReq.file;
    if (!DongFile) {
      return DongRes.json({ code: 400, msg: '请选择要上传的文件', data: null });
    }

    const DongOriginalName = Buffer.from(DongFile.originalname, 'latin1').toString('utf8');

    try {
      const DongRecord = await DongKb.DongAddFile({
        DongId: 'DongKb_' + Date.now() + '_' + Math.random().toString(16).slice(2, 8),
        DongName: DongOriginalName,
        DongSize: DongFile.size,
        DongPath: DongFile.path,
      });

      console.log('[DongKb] 上传解析完成：', DongOriginalName, '字符分块：', DongRecord.DongChunks.length);

      // 文档元数据同步到 MySQL（失败不影响上传结果）
      DongKnowledgeModel.DongUpsertDoc({
        DongId: DongRecord.DongId,
        DongName: DongRecord.DongName,
        DongExt: DongRecord.DongExt,
        DongSize: DongRecord.DongSize,
        DongChunkCount: DongRecord.DongChunks.length,
        DongStatus: 'ready',
        DongUploadedAt: DongRecord.DongUploadedAt,
      }).catch(function (DongDbError) {
        console.error('[DongDb] 知识库文档落库失败：', DongDbError.message);
      });

      return DongRes.json({
        code: 0,
        msg: '上传成功',
        data: {
          DongId: DongRecord.DongId,
          DongName: DongRecord.DongName,
          DongExt: DongRecord.DongExt,
          DongChunkCount: DongRecord.DongChunks.length,
        },
      });
    } catch (DongError) {
      console.error('[DongKb] 文件解析失败：', DongError.message);
      if (DongFile.path && DongFs.existsSync(DongFile.path)) {
        DongFs.unlinkSync(DongFile.path);
      }
      return DongRes.json({ code: 500, msg: '文件解析失败：' + DongError.message, data: null });
    }
  });
});

// GET /api/kb/list 知识库文件列表
DongRouter.get('/kb/list', function (DongReq, DongRes) {
  const DongFiles = DongKb.DongListFiles();
  DongRes.json({ code: 0, msg: '获取成功', data: { DongFiles: DongFiles } });
});

// DELETE /api/kb/:id 删除知识库文件
DongRouter.delete('/kb/:id', function (DongReq, DongRes) {
  const DongRemoved = DongKb.DongRemoveFile(DongReq.params.id);

  if (!DongRemoved) {
    return DongRes.json({ code: 404, msg: '文件不存在', data: null });
  }

  // 同步删除数据库中的文档元数据
  DongKnowledgeModel.DongDeleteDoc(DongReq.params.id).catch(function (DongDbError) {
    console.error('[DongDb] 知识库文档删除失败：', DongDbError.message);
  });

  return DongRes.json({ code: 0, msg: '删除成功', data: null });
});

// POST /api/kb/ask 基于知识库的问答
DongRouter.post('/kb/ask', async function (DongReq, DongRes) {
  const DongQuestion = String((DongReq.body && DongReq.body.question) || '').trim();

  if (!DongQuestion) {
    return DongRes.json({ code: 400, msg: 'question 不能为空', data: null });
  }

  const DongHistory = Array.isArray(DongReq.body.history)
    ? DongReq.body.history
        .filter(function (DongItem) {
          return (
            DongItem &&
            (DongItem.role === 'user' || DongItem.role === 'assistant') &&
            typeof DongItem.content === 'string' &&
            DongItem.content.trim() !== ''
          );
        })
        .slice(-8)
    : [];

  const DongMatches = DongKb.DongSearch(DongQuestion);

  const DongKnowledgeBlock = DongMatches.length
    ? DongMatches.map(function (DongItem, DongIndex) {
        return (
          '【资料' + (DongIndex + 1) + '｜' + DongItem.DongFileName + '】\n' + DongItem.DongText
        );
      }).join('\n\n')
    : '（知识库中未检索到相关资料）';

  const DongSystemContent =
    DongKbSystemRole +
    '\n\n以下是知识库检索到的资料，请优先依据资料回答；资料中没有的内容不要编造，说明会转接人工客服：\n\n' +
    DongKnowledgeBlock;

  const DongMessages = [{ role: 'system', content: DongSystemContent }]
    .concat(DongHistory)
    .concat([{ role: 'user', content: DongQuestion }]);

  console.log('[DongKb] 命中资料数：', DongMatches.length, '问题：', DongQuestion);

  try {
    const DongResult = await DongAi.DongChatCompletion(DongMessages);
    return DongRes.json({
      code: 0,
      msg: '请求成功',
      data: {
        reply: DongResult.DongReply,
        model: DongResult.DongModel,
        // 返回实际发送给大模型（含知识库片段）的完整 messages，便于浏览器控制台留证
        DongRequestMessages: DongMessages,
        DongSources: DongMatches.map(function (DongItem) {
          return {
            DongFileName: DongItem.DongFileName,
            DongChunkIndex: DongItem.DongChunkIndex,
            DongScore: DongItem.DongScore,
            DongSnippet: DongItem.DongText.slice(0, 100),
          };
        }),
      },
    });
  } catch (DongError) {
    return DongRes.json({
      code: DongError.DongCode || 500,
      msg: DongError.message,
      data: null,
    });
  }
});

module.exports = DongRouter;
