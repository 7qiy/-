/**
 * 姓名：董琦媛 | 学号：24001010728 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 商品列表页：分类 tab 切换 + 分页 + 卡片渲染
 */

(function () {
  'use strict';

  let DongCurrentCategory = '';
  let DongCurrentPage = 1;
  const DongPageSize = 8;

  const DongTabsEl = document.getElementById('DongCategoryTabs');
  const DongGridEl = document.getElementById('DongGoodsGrid');
  const DongPageEl = document.getElementById('DongPagination');

  /* ============ 轮播图（自动播放 + 指示点） ============ */
  (function DongInitCarousel() {
    const DongSlides = document.querySelectorAll('.DongCarouselSlide');
    const DongDotsEl = document.getElementById('DongCarouselDots');
    if (DongSlides.length === 0) return;

    let DongSlideIdx = 0;

    // 生成指示点
    DongDotsEl.innerHTML = Array.from(DongSlides).map(function (_, DongI) {
      return '<div class="DongCarouselDot ' + (DongI === 0 ? 'DongActive' : '') + '" data-idx="' + DongI + '"></div>';
    }).join('');

    const DongDots = DongDotsEl.querySelectorAll('.DongCarouselDot');

    function DongShowSlide(DongIdx) {
      DongSlides.forEach(function (DongS, DongI) {
        DongS.classList.toggle('DongActive', DongI === DongIdx);
      });
      DongDots.forEach(function (DongD, DongI) {
        DongD.classList.toggle('DongActive', DongI === DongIdx);
      });
    }

    DongDots.forEach(function (DongDot) {
      DongDot.addEventListener('click', function () {
        DongSlideIdx = parseInt(DongDot.getAttribute('data-idx'));
        DongShowSlide(DongSlideIdx);
      });
    });

    // 自动播放
    setInterval(function () {
      DongSlideIdx = (DongSlideIdx + 1) % DongSlides.length;
      DongShowSlide(DongSlideIdx);
    }, 3500);
  })();

  // 分类图标（按名称取首字或 emoji 近似）
  const DongEmojiMap = {
    '手机数码': '📱', '电脑办公': '💻', '服装鞋包': '👟', '家居家电': '🏠',
    '图书文具': '📚', '运动户外': '🏃', '美妆护肤': '💄', '母婴玩具': '🧸',
  };

  // 加载分类
  async function DongLoadCategories() {
    const DongResult = await window.DongCommon.DongFetch('/api/category/list');
    if (DongResult.code !== 0) return;

    const DongTabs = [{ DongId: '', DongName: '全部' }].concat(DongResult.data.DongList);
    DongTabsEl.innerHTML = DongTabs.map(function (DongC) {
      return '<div class="DongCategoryTab ' + (DongC.DongId === DongCurrentCategory ? 'DongActive' : '') +
        '" data-id="' + (DongC.DongId || '') + '">' + (DongC.DongId ? (DongEmojiMap[DongC.DongName] || '📦') + ' ' : '') + DongC.DongName + '</div>';
    }).join('');

    DongTabsEl.querySelectorAll('.DongCategoryTab').forEach(function (DongTab) {
      DongTab.addEventListener('click', function () {
        DongCurrentCategory = DongTab.getAttribute('data-id');
        DongCurrentPage = 1;
        DongTabsEl.querySelectorAll('.DongCategoryTab').forEach(function (DongT) {
          DongT.classList.remove('DongActive');
        });
        DongTab.classList.add('DongActive');
        DongLoadGoods();
      });
    });
  }

  // 加载商品
  async function DongLoadGoods() {
    let DongUrl = '/api/goods/list?page=' + DongCurrentPage + '&size=' + DongPageSize;
    if (DongCurrentCategory) {
      DongUrl += '&categoryId=' + DongCurrentCategory;
    }

    const DongResult = await window.DongCommon.DongFetch(DongUrl);
    if (DongResult.code !== 0) {
      DongGridEl.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:#e74c3c;">加载失败</p>';
      return;
    }

    const DongList = DongResult.data.DongList;
    const DongTotal = DongResult.data.DongTotal;

    if (DongList.length === 0) {
      DongGridEl.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:#999;">暂无商品</p>';
      DongPageEl.innerHTML = '';
      return;
    }

    DongGridEl.innerHTML = DongList.map(function (DongG) {
      const DongImg = DongG.DongImage
        ? '<img src="' + DongG.DongImage + '" alt="' + DongG.DongTitle + '" style="width:100%;height:160px;object-fit:cover;">'
        : '<div class="DongGoodsImg">' + (DongEmojiMap[DongG.DongCategoryName] || '📦') + '</div>';
      return (
        '<div class="DongGoodsCard DongAnimateFadeIn" onclick="location.href=\'detail.html?id=' + DongG.DongId + '\'">' +
          DongImg +
          '<div class="DongGoodsBody">' +
            '<div class="DongGoodsTitle">' + DongG.DongTitle + '</div>' +
            '<div class="DongGoodsPrice">¥' + DongG.DongPrice +
              (DongG.DongOriginPrice ? '<small>¥' + DongG.DongOriginPrice + '</small>' : '') + '</div>' +
            '<div class="DongGoodsMeta"><span>' + DongG.DongCondition + '</span><span>' + (DongG.DongLocation || '') + '</span></div>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    // 分页
    const DongTotalPages = Math.ceil(DongTotal / DongPageSize);
    let DongPageHtml = '<button ' + (DongCurrentPage === 1 ? 'disabled' : '') + ' data-page="' + (DongCurrentPage - 1) + '">上一页</button>';
    for (let DongI = 1; DongI <= DongTotalPages; DongI++) {
      DongPageHtml += '<button class="' + (DongI === DongCurrentPage ? 'DongActive' : '') + '" data-page="' + DongI + '">' + DongI + '</button>';
    }
    DongPageHtml += '<button ' + (DongCurrentPage === DongTotalPages ? 'disabled' : '') + ' data-page="' + (DongCurrentPage + 1) + '">下一页</button>';
    DongPageEl.innerHTML = DongPageHtml;

    DongPageEl.querySelectorAll('button').forEach(function (DongBtn) {
      DongBtn.addEventListener('click', function () {
        const DongP = parseInt(DongBtn.getAttribute('data-page'));
        if (DongP >= 1 && DongP <= DongTotalPages) {
          DongCurrentPage = DongP;
          DongLoadGoods();
        }
      });
    });
  }

  DongLoadCategories();
  DongLoadGoods();
})();
