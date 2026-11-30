/**
 * 姓名：董琦媛 | 学号：24001010728 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash
 * 大模型客户端：统一封装七牛云 OpenAI 兼容接口，并在控制台输出收发数据
 */
const DongBaseUrl = (process.env.LLM_BASE_URL || process.env.QINIU_BASE_URL || 'https://api.qnaigc.com/v1').replace(/\/+$/, '');
const DongApiUrl = DongBaseUrl + '/chat/completions';
const DongModel = process.env.LLM_MODEL || process.env.QINIU_MODEL || 'qiniu/conatus-free';
const DongTimeout = 60000;

function DongCreateError(DongMessage, DongCode) {
  const DongError = new Error(DongMessage);
  DongError.DongCode = DongCode;
  return DongError;
}

// 发起一次对话补全请求
async function DongChatCompletion(DongMessages) {
  const DongApiKey = (process.env.LLM_API_KEY || process.env.QINIU_API_KEY || '').trim();

  if (!DongApiKey) {
    throw DongCreateError('后端未配置 LLM_API_KEY', 500);
  }

  const DongBody = {
    model: DongModel,
    messages: DongMessages,
    stream: false,
  };

  // 输出发送给大模型的数据（不含 API Key）
  console.log('[DongAi] 发送给大模型：', JSON.stringify(DongBody, null, 2));

  const DongController = new AbortController();
  const DongTimer = setTimeout(function () {
    DongController.abort();
  }, DongTimeout);

  try {
    const DongResponse = await fetch(DongApiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + DongApiKey,
      },
      body: JSON.stringify(DongBody),
      signal: DongController.signal,
    });

    const DongJson = await DongResponse.json();

    // 输出从大模型接收到的数据
    console.log('[DongAi] 收到大模型数据：', JSON.stringify(DongJson, null, 2));

    if (!DongResponse.ok) {
      const DongUpstreamMsg =
        (DongJson && DongJson.error && DongJson.error.message) ||
        (DongJson && DongJson.message) ||
        '上游 AI 接口请求失败';
      throw DongCreateError(
        DongResponse.status === 429 ? '当前免费模型请求过于频繁，请稍后再试' : DongUpstreamMsg,
        DongResponse.status
      );
    }

    const DongReply =
      (DongJson.choices &&
        DongJson.choices[0] &&
        DongJson.choices[0].message &&
        DongJson.choices[0].message.content) ||
      '';

    return {
      DongReply: DongReply,
      DongModel: DongModel,
      DongUsage: DongJson.usage || null,
    };
  } catch (DongError) {
    if (DongError.DongCode) {
      throw DongError;
    }
    if (DongError.name === 'AbortError') {
      throw DongCreateError('AI 响应超时，请稍后重试', 504);
    }
    throw DongCreateError('AI 服务请求失败：' + DongError.message, 500);
  } finally {
    clearTimeout(DongTimer);
  }
}

module.exports = {
  DongChatCompletion: DongChatCompletion,
  DongModel: DongModel,
};
