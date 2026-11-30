/**
 * 姓名：董琦媛 | 学号：24001010728 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash
 * AI 聊天页面脚本：多轮对话、会话列表、历史回放、重命名与删除，请求后端 /api/ai/chat
 */

(function () {
  'use strict';

  const DongMessagesEl = document.getElementById('DongChatMessages');
  const DongStatusEl = document.getElementById('DongChatStatus');
  const DongFormEl = document.getElementById('DongChatForm');
  const DongInputEl = document.getElementById('DongChatInput');
  const DongSendEl = document.getElementById('DongChatSend');
  const DongClearEl = document.getElementById('DongChatClear');
  const DongNewSessionEl = document.getElementById('DongChatNewSession');
  const DongSessionListEl = document.getElementById('DongChatSessionList');

  const DongWelcomeText = '您好，我是闲鱼在线客服，可为您解答发布闲置、交易流程、物流配送、退款售后等问题，请问有什么可以帮您？';
  const DongHistoryLimit = 20;

  let DongHistory = [];
  let DongSessionId = null;
  let DongSessions = [];
  let DongIsSending = false;

  // 创建一条消息节点
  function DongCreateMessage(DongRole, DongText, DongIsError) {
    const DongItem = document.createElement('div');
    DongItem.className = 'DongChatMessage ' + (DongRole === 'user' ? 'DongChatMessageUser' : 'DongChatMessageAi');

    const DongAvatar = document.createElement('div');
    DongAvatar.className = 'DongChatAvatar';
    DongAvatar.textContent = DongRole === 'user' ? '我' : 'AI';

    const DongBubble = document.createElement('div');
    DongBubble.className = 'DongChatBubble' + (DongIsError ? ' DongChatBubbleError' : '');
    DongBubble.textContent = DongText;

    DongItem.appendChild(DongAvatar);
    DongItem.appendChild(DongBubble);
    return DongItem;
  }

  // 追加消息并滚动到底部
  function DongAppendMessage(DongRole, DongText, DongIsError) {
    DongMessagesEl.appendChild(DongCreateMessage(DongRole, DongText, DongIsError));
    DongMessagesEl.scrollTop = DongMessagesEl.scrollHeight;
  }

  // 显示/隐藏“正在思考”占位
  function DongShowTyping() {
    const DongTyping = document.createElement('div');
    DongTyping.className = 'DongChatMessage DongChatMessageAi';
    DongTyping.id = 'DongChatTyping';

    const DongAvatar = document.createElement('div');
    DongAvatar.className = 'DongChatAvatar';
    DongAvatar.textContent = 'AI';

    const DongBubble = document.createElement('div');
    DongBubble.className = 'DongChatBubble';
    DongBubble.innerHTML = '<span class="DongChatTyping"><span></span><span></span><span></span></span>';

    DongTyping.appendChild(DongAvatar);
    DongTyping.appendChild(DongBubble);
    DongMessagesEl.appendChild(DongTyping);
    DongMessagesEl.scrollTop = DongMessagesEl.scrollHeight;
  }

  function DongHideTyping() {
    const DongTyping = document.getElementById('DongChatTyping');
    if (DongTyping) {
      DongTyping.remove();
    }
  }

  function DongSetSending(DongSending) {
    DongIsSending = DongSending;
    DongSendEl.disabled = DongSending;
    DongInputEl.disabled = DongSending;
    DongStatusEl.textContent = DongSending ? 'AI 正在思考中…' : '';
  }

  // 输入框高度自适应
  function DongAutoResize() {
    DongInputEl.style.height = 'auto';
    DongInputEl.style.height = Math.min(DongInputEl.scrollHeight, 140) + 'px';
  }

  // 统一请求封装：请求与响应都输出到浏览器控制台
  async function DongRequest(DongUrl, DongMethod, DongBody) {
    const DongOptions = { method: DongMethod || 'GET', headers: {} };

    if (DongBody) {
      DongOptions.headers['Content-Type'] = 'application/json';
      DongOptions.body = JSON.stringify(DongBody);
    }

    console.group('[DongChat] 请求 ' + DongOptions.method + ' ' + DongUrl);
    console.log('请求数据：', DongBody || '无请求体');
    console.groupEnd();

    const DongResponse = await fetch(DongUrl, DongOptions);
    const DongResult = await DongResponse.json();

    console.group('[DongChat] 响应 ' + DongOptions.method + ' ' + DongUrl);
    console.log(DongResult);
    console.groupEnd();

    if (!DongResponse.ok || DongResult.code !== 0) {
      throw new Error(DongResult.msg || '请求失败：' + DongResponse.status);
    }

    return DongResult.data || {};
  }

  function DongFormatTime(DongTime) {
    const DongText = String(DongTime || '');
    return DongText.length >= 16 ? DongText.slice(5, 16) : DongText;
  }

  // 渲染会话列表
  function DongRenderSessions() {
    DongSessionListEl.innerHTML = '';

    if (!DongSessions.length) {
      const DongEmpty = document.createElement('p');
      DongEmpty.className = 'DongChatSessionEmpty';
      DongEmpty.textContent = '暂无历史会话，发送第一条消息即可自动创建';
      DongSessionListEl.appendChild(DongEmpty);
      return;
    }

    DongSessions.forEach(function (DongSession) {
      const DongWrap = document.createElement('div');
      DongWrap.className =
        'DongChatSessionItem' + (DongSession.DongId === DongSessionId ? ' DongChatSessionActive' : '');
      DongWrap.dataset.dongId = DongSession.DongId;

      const DongMain = document.createElement('button');
      DongMain.type = 'button';
      DongMain.className = 'DongChatSessionMain';
      DongMain.dataset.dongAction = 'open';

      const DongName = document.createElement('span');
      DongName.className = 'DongChatSessionName';
      DongName.textContent = DongSession.DongTitle || '新的对话';

      const DongMeta = document.createElement('span');
      DongMeta.className = 'DongChatSessionMeta';
      DongMeta.textContent =
        (DongSession.DongMessageCount || 0) + ' 条消息 · ' + DongFormatTime(DongSession.DongUpdatedAt);

      DongMain.appendChild(DongName);
      DongMain.appendChild(DongMeta);

      const DongActions = document.createElement('div');
      DongActions.className = 'DongChatSessionActions';

      [
        { DongAction: 'rename', DongLabel: '改名' },
        { DongAction: 'delete', DongLabel: '删除' },
      ].forEach(function (DongConfig) {
        const DongButton = document.createElement('button');
        DongButton.type = 'button';
        DongButton.dataset.dongAction = DongConfig.DongAction;
        DongButton.textContent = DongConfig.DongLabel;
        DongActions.appendChild(DongButton);
      });

      DongWrap.appendChild(DongMain);
      DongWrap.appendChild(DongActions);
      DongSessionListEl.appendChild(DongWrap);
    });
  }

  // 拉取会话列表
  async function DongRefreshSessions() {
    try {
      const DongData = await DongRequest('/api/ai/chat/sessions', 'GET');
      DongSessions = DongData.DongSessions || [];
      DongRenderSessions();
    } catch (DongError) {
      console.error('[DongChat] 会话列表加载失败：', DongError);
      DongSessionListEl.innerHTML = '';
      const DongEmpty = document.createElement('p');
      DongEmpty.className = 'DongChatSessionEmpty';
      DongEmpty.textContent = '会话列表加载失败，请检查后端服务与 MySQL';
      DongSessionListEl.appendChild(DongEmpty);
    }
  }

  // 加载某个会话的历史消息
  async function DongOpenSession(DongId) {
    if (DongIsSending) {
      return;
    }

    try {
      const DongData = await DongRequest(
        '/api/ai/chat/sessions/' + encodeURIComponent(DongId) + '/messages',
        'GET'
      );
      const DongMessages = DongData.DongMessages || [];

      DongSessionId = DongId;
      DongHistory = DongMessages.map(function (DongMessage) {
        return { role: DongMessage.DongRole, content: DongMessage.DongContent };
      }).slice(-DongHistoryLimit);

      DongMessagesEl.innerHTML = '';
      DongStatusEl.textContent = '';

      if (!DongMessages.length) {
        DongAppendMessage('assistant', DongWelcomeText, false);
      } else {
        DongMessages.forEach(function (DongMessage) {
          DongAppendMessage(DongMessage.DongRole, DongMessage.DongContent, false);
        });
      }

      DongRenderSessions();
      DongInputEl.focus();
    } catch (DongError) {
      console.error('[DongChat] 历史消息加载失败：', DongError);
      DongStatusEl.textContent = '会话加载失败：' + DongError.message;
    }
  }

  // 开启新会话（未发送消息前不创建数据库记录）
  function DongStartNewSession() {
    DongSessionId = null;
    DongHistory = [];
    DongMessagesEl.innerHTML = '';
    DongStatusEl.textContent = '';
    DongAppendMessage('assistant', DongWelcomeText, false);
    DongRenderSessions();
  }

  // 重命名会话
  async function DongRenameSession(DongId) {
    const DongTarget = DongSessions.find(function (DongSession) {
      return DongSession.DongId === DongId;
    });
    const DongTitle = window.prompt('请输入新的会话名称', (DongTarget && DongTarget.DongTitle) || '');

    if (DongTitle === null) {
      return;
    }

    if (!DongTitle.trim()) {
      window.alert('会话名称不能为空');
      return;
    }

    try {
      await DongRequest('/api/ai/chat/sessions/' + encodeURIComponent(DongId), 'PATCH', {
        title: DongTitle.trim(),
      });
      await DongRefreshSessions();
    } catch (DongError) {
      console.error('[DongChat] 重命名失败：', DongError);
      window.alert('重命名失败：' + DongError.message);
    }
  }

  // 删除会话
  async function DongDeleteSession(DongId) {
    if (!window.confirm('确定删除该会话及其全部消息吗？删除后不可恢复。')) {
      return;
    }

    try {
      await DongRequest('/api/ai/chat/sessions/' + encodeURIComponent(DongId), 'DELETE');

      if (DongId === DongSessionId) {
        DongStartNewSession();
      }

      await DongRefreshSessions();
    } catch (DongError) {
      console.error('[DongChat] 删除失败：', DongError);
      window.alert('删除失败：' + DongError.message);
    }
  }

  // 发送对话
  async function DongSendMessage() {
    const DongText = DongInputEl.value.trim();

    if (!DongText || DongIsSending) {
      return;
    }

    DongAppendMessage('user', DongText, false);
    DongHistory.push({ role: 'user', content: DongText });

    DongInputEl.value = '';
    DongAutoResize();
    DongSetSending(true);
    DongShowTyping();

    try {
      const DongRound = Math.floor(DongHistory.length / 2) + 1;
      console.group('[DongChat] 第 ' + DongRound + ' 轮 · 发送给后端的数据');
      console.log('请求地址：', '/api/ai/chat');
      console.log('会话 ID：', DongSessionId || '（新会话，由后端创建）');
      console.log('携带历史消息数：', DongHistory.length);
      console.log('messages：', JSON.parse(JSON.stringify(DongHistory)));
      console.groupEnd();

      const DongMaxAttempt = 3;
      let DongResponse = null;
      let DongResult = null;

      for (let DongAttempt = 1; DongAttempt <= DongMaxAttempt; DongAttempt++) {
        DongResponse = await fetch('/api/ai/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: DongHistory, DongSessionId: DongSessionId }),
        });
        DongResult = await DongResponse.json();

        console.group(
          '[DongChat] 第 ' + DongRound + ' 轮 · 收到后端的完整数据（第 ' + DongAttempt + ' 次请求）'
        );
        console.log(DongResult);
        if (DongResult.data && DongResult.data.DongRequestMessages) {
          console.log('实际发送给大模型的 messages：', DongResult.data.DongRequestMessages);
        }
        console.groupEnd();

        // 免费模型全局限流时自动退避重试
        if (DongResult.code !== 429 || DongAttempt === DongMaxAttempt) {
          break;
        }

        DongStatusEl.textContent = '模型繁忙，' + DongAttempt * 4 + ' 秒后自动重试…';
        await new Promise(function (DongResolve) {
          setTimeout(DongResolve, DongAttempt * 4000);
        });
      }

      // 失败时后端也会返回已落库的会话 ID
      if (DongResult.data && DongResult.data.DongSessionId) {
        DongSessionId = DongResult.data.DongSessionId;
      }

      if (!DongResponse.ok || DongResult.code !== 0) {
        throw new Error(DongResult.msg || '请求失败');
      }

      const DongReply = (DongResult.data && DongResult.data.reply) || '（AI 未返回内容）';
      DongHistory.push({ role: 'assistant', content: DongReply });
      DongHideTyping();
      DongAppendMessage('assistant', DongReply, false);
      await DongRefreshSessions();
    } catch (DongError) {
      console.error('[DongChat] 对话失败：', DongError);
      DongHideTyping();
      DongAppendMessage('assistant', '发送失败：' + DongError.message, true);
      // 保留用户消息，但移除本轮未得到回复的消息，避免上下文错位
      DongHistory.pop();
      await DongRefreshSessions();
    } finally {
      DongSetSending(false);
      DongInputEl.focus();
    }
  }

  // 事件绑定
  DongFormEl.addEventListener('submit', function (DongEvent) {
    DongEvent.preventDefault();
    DongSendMessage();
  });

  DongInputEl.addEventListener('input', DongAutoResize);

  DongInputEl.addEventListener('keydown', function (DongEvent) {
    if (DongEvent.key === 'Enter' && !DongEvent.shiftKey) {
      DongEvent.preventDefault();
      DongSendMessage();
    }
  });

  DongClearEl.addEventListener('click', function () {
    DongStartNewSession();
    DongInputEl.focus();
    console.log('[DongChat] 已开启新对话');
  });

  DongNewSessionEl.addEventListener('click', function () {
    DongStartNewSession();
    DongInputEl.focus();
  });

  DongSessionListEl.addEventListener('click', function (DongEvent) {
    const DongActionEl = DongEvent.target.closest('[data-dong-action]');
    const DongItemEl = DongEvent.target.closest('.DongChatSessionItem');

    if (!DongActionEl || !DongItemEl) {
      return;
    }

    const DongId = DongItemEl.dataset.dongId;
    const DongAction = DongActionEl.dataset.dongAction;

    if (DongAction === 'open') {
      DongOpenSession(DongId);
    } else if (DongAction === 'rename') {
      DongRenameSession(DongId);
    } else if (DongAction === 'delete') {
      DongDeleteSession(DongId);
    }
  });

  DongStartNewSession();
  DongRefreshSessions();
  DongInputEl.focus();
})();
