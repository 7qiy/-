/**
 * 姓名：董琦媛 | 学号：24001010728 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash
 * 知识库存储与检索：文件解析、文本分块、关键词检索、索引持久化
 */
const DongFs = require('fs');
const DongPath = require('path');
const DongAdmZip = require('adm-zip');

const DongBackendDir = DongPath.join(__dirname, '..');
const DongDataDir = DongPath.join(DongBackendDir, 'data');
const DongUploadDir = DongPath.join(DongBackendDir, 'uploads', 'knowledge');
const DongSeedDir = DongPath.join(DongBackendDir, 'seed');
const DongIndexFile = DongPath.join(DongDataDir, 'DongKnowledgeIndex.json');

const DongAllowedExt = ['.doc', '.docx', '.ppt', '.pptx', '.pdf', '.txt', '.md'];
const DongChunkSize = 400;
const DongChunkOverlap = 60;
const DongTopK = 4;

function DongEnsureDirs() {
  [DongDataDir, DongUploadDir, DongSeedDir].forEach(function (DongDir) {
    if (!DongFs.existsSync(DongDir)) {
      DongFs.mkdirSync(DongDir, { recursive: true });
    }
  });
}

function DongReadIndex() {
  DongEnsureDirs();
  if (!DongFs.existsSync(DongIndexFile)) {
    return { DongFiles: [] };
  }
  try {
    const DongRaw = DongFs.readFileSync(DongIndexFile, 'utf8');
    const DongParsed = JSON.parse(DongRaw);
    return { DongFiles: Array.isArray(DongParsed.DongFiles) ? DongParsed.DongFiles : [] };
  } catch (DongError) {
    console.error('[DongKb] 索引读取失败：', DongError.message);
    return { DongFiles: [] };
  }
}

function DongWriteIndex(DongIndex) {
  DongEnsureDirs();
  DongFs.writeFileSync(DongIndexFile, JSON.stringify(DongIndex, null, 2), 'utf8');
}

function DongDecodeXml(DongText) {
  return DongText
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

// Word 文档（.doc / .docx）
async function DongParseWord(DongFilePath) {
  const DongWordExtractor = require('word-extractor');
  const DongDoc = await new DongWordExtractor().extract(DongFilePath);
  return DongDoc.getBody();
}

// PowerPoint（.pptx）：读取每页幻灯片中的文本节点
function DongParsePptx(DongFilePath) {
  const DongZip = new DongAdmZip(DongFilePath);
  const DongSlideEntries = DongZip
    .getEntries()
    .filter(function (DongEntry) {
      return /^ppt\/slides\/slide\d+\.xml$/.test(DongEntry.entryName);
    })
    .sort(function (DongA, DongB) {
      return DongA.entryName.localeCompare(DongB.entryName, undefined, { numeric: true });
    });

  const DongParts = DongSlideEntries.map(function (DongEntry) {
    const DongXml = DongZip.readAsText(DongEntry);
    const DongMatches = DongXml.match(/<a:t>[\s\S]*?<\/a:t>/g) || [];
    return DongMatches
      .map(function (DongNode) {
        return DongDecodeXml(DongNode.replace(/<[^>]+>/g, ''));
      })
      .join(' ');
  });

  return DongParts.join('\n');
}

// PDF 文档
async function DongParsePdf(DongFilePath) {
  const DongPdfParse = require('pdf-parse');
  const DongBuffer = DongFs.readFileSync(DongFilePath);
  const DongData = await DongPdfParse(DongBuffer);
  return DongData.text;
}

// 根据扩展名解析文件为纯文本
async function DongParseFile(DongFilePath, DongExt) {
  if (DongExt === '.txt' || DongExt === '.md') {
    return DongFs.readFileSync(DongFilePath, 'utf8');
  }
  if (DongExt === '.doc' || DongExt === '.docx') {
    return DongParseWord(DongFilePath);
  }
  if (DongExt === '.pptx') {
    return DongParsePptx(DongFilePath);
  }
  if (DongExt === '.pdf') {
    return DongParsePdf(DongFilePath);
  }
  if (DongExt === '.ppt') {
    throw new Error('暂不支持旧版 .ppt，请另存为 .pptx 后上传');
  }
  throw new Error('不支持的文件类型：' + DongExt);
}

// 文本分块（按长度切分并保留重叠）
function DongSplitChunks(DongText) {
  const DongClean = String(DongText || '')
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (!DongClean) {
    return [];
  }

  const DongChunks = [];
  let DongStart = 0;

  while (DongStart < DongClean.length) {
    const DongEnd = Math.min(DongStart + DongChunkSize, DongClean.length);
    const DongPiece = DongClean.slice(DongStart, DongEnd).trim();
    if (DongPiece) {
      DongChunks.push(DongPiece);
    }
    if (DongEnd >= DongClean.length) {
      break;
    }
    DongStart = DongEnd - DongChunkOverlap;
  }

  return DongChunks;
}

// 中文按二元组切词，英文/数字按整词切分
function DongTokenize(DongText) {
  const DongNormalized = String(DongText || '').toLowerCase();
  const DongTokens = [];
  const DongLatinWords = DongNormalized.match(/[a-z0-9_]+/g) || [];
  DongLatinWords.forEach(function (DongWord) {
    if (DongWord.length > 1) {
      DongTokens.push(DongWord);
    }
  });

  const DongChineseChars = DongNormalized.replace(/[^\u4e00-\u9fa5]+/g, ' ').trim();
  DongChineseChars.split(/\s+/).forEach(function (DongSentence) {
    for (let DongIndex = 0; DongIndex < DongSentence.length - 1; DongIndex++) {
      DongTokens.push(DongSentence.slice(DongIndex, DongIndex + 2));
    }
  });

  return DongTokens;
}

function DongCountTerms(DongTokens) {
  const DongCounter = {};
  DongTokens.forEach(function (DongToken) {
    DongCounter[DongToken] = (DongCounter[DongToken] || 0) + 1;
  });
  return DongCounter;
}

// 新增知识库文件：解析 -> 分块 -> 持久化
async function DongAddFile(DongFileInfo) {
  const DongIndex = DongReadIndex();
  const DongExt = DongPath.extname(DongFileInfo.DongName).toLowerCase();
  const DongText = await DongParseFile(DongFileInfo.DongPath, DongExt);
  const DongChunks = DongSplitChunks(DongText);

  if (DongChunks.length === 0) {
    throw new Error('文件解析后没有可用文本内容');
  }

  const DongRecord = {
    DongId: DongFileInfo.DongId,
    DongName: DongFileInfo.DongName,
    DongExt: DongExt,
    DongSize: DongFileInfo.DongSize,
    DongSavedName: DongPath.basename(DongFileInfo.DongPath),
    DongUploadedAt: new Date().toISOString(),
    DongChunks: DongChunks,
  };

  DongIndex.DongFiles.push(DongRecord);
  DongWriteIndex(DongIndex);

  console.log('[DongKb] 已入库文件：', DongRecord.DongName, '分块数：', DongChunks.length);
  return DongRecord;
}

function DongListFiles() {
  return DongReadIndex().DongFiles.map(function (DongFile) {
    return {
      DongId: DongFile.DongId,
      DongName: DongFile.DongName,
      DongExt: DongFile.DongExt,
      DongSize: DongFile.DongSize,
      DongUploadedAt: DongFile.DongUploadedAt,
      DongChunkCount: DongFile.DongChunks.length,
    };
  });
}

function DongRemoveFile(DongId) {
  const DongIndex = DongReadIndex();
  const DongTarget = DongIndex.DongFiles.find(function (DongFile) {
    return DongFile.DongId === DongId;
  });

  if (!DongTarget) {
    return false;
  }

  DongIndex.DongFiles = DongIndex.DongFiles.filter(function (DongFile) {
    return DongFile.DongId !== DongId;
  });
  DongWriteIndex(DongIndex);

  const DongFilePath = DongPath.join(DongUploadDir, DongTarget.DongSavedName);
  if (DongFs.existsSync(DongFilePath)) {
    DongFs.unlinkSync(DongFilePath);
  }

  console.log('[DongKb] 已删除文件：', DongTarget.DongName);
  return true;
}

// 关键词打分检索
function DongSearch(DongQuestion, DongLimit) {
  const DongQueryCounter = DongCountTerms(DongTokenize(DongQuestion));
  const DongQueryTokens = Object.keys(DongQueryCounter);
  const DongResults = [];

  DongReadIndex().DongFiles.forEach(function (DongFile) {
    DongFile.DongChunks.forEach(function (DongChunk, DongChunkIndex) {
      const DongChunkCounter = DongCountTerms(DongTokenize(DongChunk));
      let DongScore = 0;

      DongQueryTokens.forEach(function (DongToken) {
        if (DongChunkCounter[DongToken]) {
          DongScore += DongQueryCounter[DongToken];
        }
      });

      if (DongScore > 0) {
        DongResults.push({
          DongFileId: DongFile.DongId,
          DongFileName: DongFile.DongName,
          DongChunkIndex: DongChunkIndex,
          DongScore: DongScore,
          DongText: DongChunk,
        });
      }
    });
  });

  return DongResults
    .sort(function (DongA, DongB) {
      return DongB.DongScore - DongA.DongScore;
    })
    .slice(0, DongLimit || DongTopK);
}

// 首次启动时自动导入 seed 目录中的示例文件
async function DongSeedIfEmpty() {
  const DongIndex = DongReadIndex();

  if (DongIndex.DongFiles.length > 0) {
    return;
  }

  if (!DongFs.existsSync(DongSeedDir)) {
    return;
  }

  const DongSeedFiles = DongFs.readdirSync(DongSeedDir).filter(function (DongName) {
    return DongAllowedExt.indexOf(DongPath.extname(DongName).toLowerCase()) !== -1;
  });

  for (const DongName of DongSeedFiles) {
    const DongSourcePath = DongPath.join(DongSeedDir, DongName);
    const DongStat = DongFs.statSync(DongSourcePath);
    const DongId = 'DongSeed_' + Date.now() + '_' + Math.random().toString(16).slice(2, 8);
    const DongSavedName = DongId + DongPath.extname(DongName);
    const DongTargetPath = DongPath.join(DongUploadDir, DongSavedName);
    DongFs.copyFileSync(DongSourcePath, DongTargetPath);

    try {
      await DongAddFile({
        DongId: DongId,
        DongName: DongName,
        DongSize: DongStat.size,
        DongPath: DongTargetPath,
      });
    } catch (DongError) {
      console.error('[DongKb] 示例文件入库失败：', DongName, DongError.message);
      if (DongFs.existsSync(DongTargetPath)) {
        DongFs.unlinkSync(DongTargetPath);
      }
    }
  }
}

module.exports = {
  DongAllowedExt: DongAllowedExt,
  DongUploadDir: DongUploadDir,
  DongEnsureDirs: DongEnsureDirs,
  DongAddFile: DongAddFile,
  DongListFiles: DongListFiles,
  DongRemoveFile: DongRemoveFile,
  DongSearch: DongSearch,
  DongSeedIfEmpty: DongSeedIfEmpty,
  DongSplitChunks: DongSplitChunks,
};
