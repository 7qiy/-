/**
 * 姓名：董琦媛 | 学号：24001010728 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 商品详情页：URL 传参取 id，调用详情接口，渲染主信息与相关推荐
 */

(function () {
  'use strict';

  // 从 URL 取 id（指导书要求的 URL 传参）
  const DongParams = new URLSearchParams(location.search);
  const DongId = DongParams.get('id');

  const DongWrap = document.getElementById('DongDetailWrap');
  const DongRelatedGrid = document.getElementById('DongRelatedGrid');

  const DongEmojiMap = {
    '手机数码': '📱', '电脑办公': '💻', '服装鞋包': '👟', '家居家电': '🏠',
    '图书文具': '📚', '运动户外': '🏃', '美妆护肤': '💄', '母婴玩具': '🧸',
  };

  async function DongLoadDetail() {
    if (!DongId) {
      DongWrap.innerHTML = '<p style="grid-column:1/-1;color:#e74c3c;">缺少商品 id 参数</p>';
      return;
    }

    const DongResult = await window.DongCommon.DongFetch('/api/goods/detail?id=' + DongId);
    console.log('[DongDetail] 商品详情返回：', DongResult);

    if (DongResult.code !== 0) {
      DongWrap.innerHTML = '<p style="grid-column:1/-1;color:#e74c3c;">' + DongResult.msg + '</p>';
      return;
    }

    const DongG = DongResult.data.DongGoods;
    document.title = DongG.DongTitle + ' | 闲鱼二手交易平台';

    DongWrap.innerHTML =
      '<div class="DongDetailImg">' +
        (DongG.DongImage
          ? '<img src="' + DongG.DongImage + '" alt="' + DongG.DongTitle + '" style="width:100%;height:100%;object-fit:cover;border-radius:10px;">'
          : (DongEmojiMap[DongG.DongCategoryName] || '📦')) +
      '</div>' +
      '<div>' +
        '<h1 class="DongDetailTitle">' + DongG.DongTitle + '</h1>' +
        '<div class="DongDetailPrice">¥' + DongG.DongPrice +
          (DongG.DongOriginPrice ? '<small style="font-size:14px;color:#999;text-decoration:line-through;margin-left:8px;">原价 ¥' + DongG.DongOriginPrice + '</small>' : '') +
        '</div>' +
        '<p class="DongDetailMeta">成色：' + DongG.DongCondition + ' · 分类：' + DongG.DongCategoryName + '</p>' +
        '<p class="DongDetailMeta">卖家：' + DongG.DongSeller + ' · 所在地：' + (DongG.DongLocation || '未知') + '</p>' +
        '<p class="DongDetailMeta">浏览：' + DongG.DongViewCount + ' 次 · 发布于：' + DongG.DongCreatedAt + '</p>' +
        '<p class="DongDetailDesc">' + (DongG.DongDescription || '卖家暂未填写描述') + '</p>' +
        '<button class="DongFormBtn" style="width:auto;padding:10px 40px;margin-top:20px;" onclick="alert(\'已发起聊天，正在为您转接客服…\')">立即聊聊</button>' +
      '</div>';

    // 相关推荐
    const DongList = DongResult.data.DongRelated || [];
    DongRelatedGrid.innerHTML = DongList.map(function (DongR) {
      const DongImg = DongR.DongImage
        ? '<img src="' + DongR.DongImage + '" alt="' + DongR.DongTitle + '" style="width:100%;height:160px;object-fit:cover;">'
        : '<div class="DongGoodsImg">📦</div>';
      return (
        '<div class="DongGoodsCard" onclick="location.href=\'detail.html?id=' + DongR.DongId + '\'">' +
          DongImg +
          '<div class="DongGoodsBody">' +
            '<div class="DongGoodsTitle">' + DongR.DongTitle + '</div>' +
            '<div class="DongGoodsPrice">¥' + DongR.DongPrice + '</div>' +
          '</div>' +
        '</div>'
      );
    }).join('');
  }

  DongLoadDetail();
})();
