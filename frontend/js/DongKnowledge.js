/**
 * 姓名：董琦媛 | 学号：24001010728 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash
 * 知识库页面脚本：文件上传、列表管理、基于知识库的问答
 */

(function () {
  'use strict';

  const DongFileInput = document.getElementById('DongKbFileInput');
  const DongUploader = document.getElementById('DongKbUploader');
  const DongUploadStatus = document.getElementById('DongKbUploadStatus');
  const DongFileList = document.getElementById('DongKbFileList');
  const DongEmpty = document.getElementById('DongKbEmpty');

  const DongMessagesEl = document.getElementById('DongKbMessages');
  const DongStatusEl = document.getElementById('DongKbStatus');
  const DongAskForm = document.getElementById('DongKbAskForm');
  const DongAskInput = document.getElementById('DongKbAskInput');
  const DongAskSend = document.getElementById('DongKbAskSend');

  const DongWelcomeText =
    '知识库问答已就绪：先上传 doc / docx / pptx / pdf / txt 文档，再向我提问，我会优先依据知识库资料回答。';

  let DongHistory = [];
  let DongIsAsking = false;

  /* ==================== 通用工具 ==================== */
  function DongFormatSize(DongBytes) {
    if (!DongBytes) {
      return '0 B';
    }
    if (DongBytes < 1024) {
      return DongBytes + ' B';
    }
    if (DongBytes < 1024 * 1024) {
      return (DongBytes / 1024).toFixed(1) + ' KB';
    }
    return (DongBytes / 1024 / 1024).toFixed(2) + ' MB';
  }

  function DongFormatTime(DongIso) {
    const DongDate = new Date(DongIso);
    if (Number.isNaN(DongDate.getTime())) {
      return '';
    }
    const DongPad = function (DongValue) {
      return String(DongValue).padStart(2, '0');
    };
    return (
      DongDate.getFullYear() +
      '-' + DongPad(DongDate.getMonth() + 1) +
      '-' + DongPad(DongDate.getDate()) +
      ' ' + DongPad(DongDate.getHours()) +
      ':' + DongPad(DongDate.getMinutes())
    );
  }

  function DongSetUploadStatus(DongText, DongIsError) {
    DongUploadStatus.textContent = DongText || '';
    DongUploadStatus.className = 'DongKbUploadStatus' + (DongIsError ? ' DongKbStatusError' : '');
  }

  /* ==================== 文件列表 ==================== */
  function DongRenderFiles(DongFiles) {
    DongFileList.innerHTML = '';
    DongEmpty.style.display = DongFiles.length ? 'none' : 'block';

    DongFiles.forEach(function (DongFile) {
      const DongItem = document.createElement('li');
      DongItem.className = 'DongKbFileItem';

      const DongBadge = document.createElement('span');
      DongBadge.className = 'DongKbFileBadge';
      DongBadge.textContent = (DongFile.DongExt || '').replace('.', '') || 'doc';

      const DongBody = document.createElement('span');
      DongBody.className = 'DongKbFileBody';

      const DongName = document.createElement('span');
      DongName.className = 'DongKbFileName';
      DongName.textContent = DongFile.DongName;
      DongName.title = DongFile.DongName;

      const DongMeta = document.createElement('span');
      DongMeta.className = 'DongKbFileMeta';
      DongMeta.textContent =
        DongFormatSize(DongFile.DongSize) +
        ' · ' + DongFile.DongChunkCount + ' 个文本块 · ' +
        DongFormatTime(DongFile.DongUploadedAt);

      const DongDelete = document.createElement('button');
      DongDelete.className = 'DongKbDelete';
      DongDelete.type = 'button';
      DongDelete.textContent = '删除';
      DongDelete.addEventListener('click', function () {
        DongDeleteFile(DongFile.DongId, DongFile.DongName);
      });

      DongBody.appendChild(DongName);
      DongBody.appendChild(DongMeta);
      DongItem.appendChild(DongBadge);
      DongItem.appendChild(DongBody);
      DongItem.appendChild(DongDelete);
      DongFileList.appendChild(DongItem);
    });
  }

  async function DongLoadFiles() {
    try {
      const DongResponse = await fetch('/api/kb/list');
      const DongResult = await DongResponse.json();
      console.log('[DongKnowledge] 文件列表：', DongResult);

      if (DongResult.code !== 0) {
        throw new Error(DongResult.msg || '获取列表失败');
      }

      DongRenderFiles(DongResult.data.DongFiles || []);
    } catch (DongError) {
      console.error('[DongKnowledge] 获取文件列表失败：', DongError);
      DongSetUploadStatus('获取文件列表失败：' + DongError.message, true);
    }
  }

  async function DongDeleteFile(DongId, DongName) {
    if (!window.confirm('确定删除知识库文件「' + DongName + '」吗？')) {
      return;
    }

    try {
      const DongResponse = await fetch('/api/kb/' + encodeURIComponent(DongId), { method: 'DELETE' });
      const DongResult = await DongResponse.json();
      console.log('[DongKnowledge] 删除结果：', DongResult);

      if (DongResult.code !== 0) {
        throw new Error(DongResult.msg || '删除失败');
      }

      DongSetUploadStatus('已删除：' + DongName);
      DongLoadFiles();
    } catch (DongError) {
      console.error('[DongKnowledge] 删除失败：', DongError);
      DongSetUploadStatus('删除失败：' + DongError.message, true);
    }
  }

  /* ==================== 文件上传 ==================== */
  async function DongUploadFiles(DongFileCollection) {
    const DongFiles = Array.from(DongFileCollection || []);
    if (!DongFiles.length) {
      return;
    }

    for (const DongFile of DongFiles) {
      DongSetUploadStatus('正在上传并解析：' + DongFile.name + ' ...');

      const DongFormData = new FormData();
      DongFormData.append('file', DongFile);

      try {
        const DongResponse = await fetch('/api/kb/upload', {
          method: 'POST',
          body: DongFormData,
        });
        const DongResult = await DongResponse.json();
        console.log('[DongKnowledge] 上传结果：', DongResult);

        if (DongResult.code !== 0) {
          throw new Error(DongResult.msg || '上传失败');
        }

        DongSetUploadStatus(
          '上传成功：' + DongFile.name + '（' + DongResult.data.DongChunkCount + ' 个文本块）'
        );
      } catch (DongError) {
        console.error('[DongKnowledge] 上传失败：', DongError);
        DongSetUploadStatus('上传失败：' + DongFile.name + '，' + DongError.message, true);
      }
    }

    DongFileInput.value = '';
    DongLoadFiles();
  }

  /* ==================== 问答 ==================== */
  function DongCreateMessage(DongRole, DongText, DongIsError) {
    const DongItem = document.createElement('div');
    DongItem.className = 'DongKbMessage ' + (DongRole === 'user' ? 'DongKbMessageUser' : 'DongKbMessageAi');

    const DongAvatar = document.createElement('div');
    DongAvatar.className = 'DongKbAvatar';
    DongAvatar.textContent = DongRole === 'user' ? '我' : 'AI';

    const DongBubble = document.createElement('div');
    DongBubble.className = 'DongKbBubble' + (DongIsError ? ' DongKbBubbleError' : '');
    DongBubble.textContent = DongText;

    DongItem.appendChild(DongAvatar);
    DongItem.appendChild(DongBubble);
    return { DongItem: DongItem, DongBubble: DongBubble };
  }

  function DongAppendMessage(DongRole, DongText, DongIsError) {
    const DongNode = DongCreateMessage(DongRole, DongText, DongIsError);
    DongMessagesEl.appendChild(DongNode.DongItem);
    DongMessagesEl.scrollTop = DongMessagesEl.scrollHeight;
    return DongNode.DongBubble;
  }

  function DongAppendSources(DongBubble, DongSources) {
    if (!DongSources || !DongSources.length) {
      return;
    }

    const DongBox = document.createElement('div');
    DongBox.className = 'DongKbSources';
    DongBox.textContent = '参考知识库：';

    DongSources.forEach(function (DongSource) {
      const DongLine = document.createElement('span');
      DongLine.className = 'DongKbSourceItem';
      DongLine.textContent =
        '· ' + DongSource.DongFileName + '（第 ' + (DongSource.DongChunkIndex + 1) + ' 段，匹配度 ' + DongSource.DongScore + '）';
      DongBox.appendChild(DongLine);
    });

    DongBubble.appendChild(DongBox);
    DongMessagesEl.scrollTop = DongMessagesEl.scrollHeight;
  }

  function DongSetAsking(DongAsking) {
    DongIsAsking = DongAsking;
    DongAskSend.disabled = DongAsking;
    DongAskInput.disabled = DongAsking;
    DongStatusEl.textContent = DongAsking ? '正在检索知识库并生成回答…' : '';
  }

  function DongAutoResize() {
    DongAskInput.style.height = 'auto';
    DongAskInput.style.height = Math.min(DongAskInput.scrollHeight, 120) + 'px';
  }

  async function DongAskQuestion() {
    const DongQuestion = DongAskInput.value.trim();

    if (!DongQuestion || DongIsAsking) {
      return;
    }

    DongAppendMessage('user', DongQuestion, false);
    DongHistory.push({ role: 'user', content: DongQuestion });
    DongAskInput.value = '';
    DongAutoResize();
    DongSetAsking(true);

    try {
      const DongRequestPayload = {
        question: DongQuestion,
        history: DongHistory.slice(0, -1),
      };

      console.group('[DongKnowledge] 发送给后端的数据');
      console.log('请求地址：', '/api/kb/ask');
      console.log('请求体：', JSON.parse(JSON.stringify(DongRequestPayload)));
      console.groupEnd();

      const DongResponse = await fetch('/api/kb/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(DongRequestPayload),
      });
      const DongResult = await DongResponse.json();

      console.group('[DongKnowledge] 收到后端的完整数据');
      console.log(DongResult);
      console.log('命中资料：', (DongResult.data && DongResult.data.DongSources) || []);
      console.groupEnd();

      if (!DongResponse.ok || DongResult.code !== 0) {
        throw new Error(DongResult.msg || '问答失败');
      }

      const DongReply = (DongResult.data && DongResult.data.reply) || '（AI 未返回内容）';
      const DongSources = (DongResult.data && DongResult.data.DongSources) || [];

      DongHistory.push({ role: 'assistant', content: DongReply });
      const DongBubble = DongAppendMessage('assistant', DongReply, false);
      DongAppendSources(DongBubble, DongSources);
    } catch (DongError) {
      console.error('[DongKnowledge] 问答失败：', DongError);
      DongAppendMessage('assistant', '回答失败：' + DongError.message, true);
      DongHistory.pop();
    } finally {
      DongSetAsking(false);
      DongAskInput.focus();
    }
  }

  // 初始化欢迎语
  DongAppendMessage('assistant', DongWelcomeText, false);

  /* ==================== 事件绑定 ==================== */
  DongFileInput.addEventListener('change', function () {
    DongUploadFiles(DongFileInput.files);
  });

  ['dragenter', 'dragover'].forEach(function (DongEventName) {
    DongUploader.addEventListener(DongEventName, function (DongEvent) {
      DongEvent.preventDefault();
      DongUploader.classList.add('DongKbUploaderActive');
    });
  });

  ['dragleave', 'drop'].forEach(function (DongEventName) {
    DongUploader.addEventListener(DongEventName, function (DongEvent) {
      DongEvent.preventDefault();
      DongUploader.classList.remove('DongKbUploaderActive');
    });
  });

  DongUploader.addEventListener('drop', function (DongEvent) {
    DongUploadFiles(DongEvent.dataTransfer.files);
  });

  DongAskForm.addEventListener('submit', function (DongEvent) {
    DongEvent.preventDefault();
    DongAskQuestion();
  });

  DongAskInput.addEventListener('input', DongAutoResize);

  DongAskInput.addEventListener('keydown', function (DongEvent) {
    if (DongEvent.key === 'Enter' && !DongEvent.shiftKey) {
      DongEvent.preventDefault();
      DongAskQuestion();
    }
  });

  DongLoadFiles();
  DongAskInput.focus();
})();
