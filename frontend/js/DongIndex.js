/**
 * 姓名：董琦媛 | 学号：24001010728 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 * 首页脚本：页面导航渲染 + canvas 粒子网络背景动画
 */

(function () {
  'use strict';

  /* ==================== 页面清单（新建页面后在此处追加） ==================== */
  const DongPages = [
    {
      DongPageName: '首页',
      DongPageFile: 'index.html',
      DongPageDesc: '项目首页：展示项目信息、个人信息与全部页面入口',
      DongPageState: '已完成',
    },
    {
      DongPageName: '商品列表',
      DongPageFile: 'list.html',
      DongPageDesc: '分类筛选、卡片列表、分页浏览全部闲置商品',
      DongPageState: '已完成',
    },
    {
      DongPageName: '商品详情',
      DongPageFile: 'detail.html?id=1',
      DongPageDesc: 'URL 传参加载商品详情，含相关推荐',
      DongPageState: '已完成',
    },
    {
      DongPageName: '搜索结果',
      DongPageFile: 'search.html?kw=iPhone',
      DongPageDesc: '关键词搜索闲置商品',
      DongPageState: '已完成',
    },
    {
      DongPageName: '用户登录',
      DongPageFile: 'login.html',
      DongPageDesc: '用户名密码登录，token 保持登录态',
      DongPageState: '已完成',
    },
    {
      DongPageName: '用户注册',
      DongPageFile: 'register.html',
      DongPageDesc: '注册新账号，含表单校验',
      DongPageState: '已完成',
    },
    {
      DongPageName: '个人中心',
      DongPageFile: 'profile.html',
      DongPageDesc: '查看个人信息、发布商品数',
      DongPageState: '已完成',
    },
    {
      DongPageName: '后台管理',
      DongPageFile: 'admin.html',
      DongPageDesc: '商品/分类/用户三实体管理，ECharts 仪表盘',
      DongPageState: '已完成',
    },
    {
      DongPageName: '在线客服',
      DongPageFile: 'chat.html',
      DongPageDesc: '基于七牛云大模型的智能在线客服，解答交易与售后问题',
      DongPageState: '已完成',
    },
    {
      DongPageName: '知识库管理',
      DongPageFile: 'knowledge.html',
      DongPageDesc: '上传 doc/docx/pptx/pdf/txt 文档，构建专属客服知识库并问答',
      DongPageState: '已完成',
    },
  ];

  const DongHomeIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.6 12 3l9 7.6"/><path d="M5 9.6V21h14V9.6"/><path d="M9.5 21v-6h5v6"/></svg>';
  const DongPageIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 12h6M9 16h6"/></svg>';
  const DongChatIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/><path d="M8.5 10.5h7M8.5 13h4"/></svg>';
  const DongKbIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/></svg>';

  // 根据文件名选择图标
  function DongPickIcon(DongFile) {
    if (DongFile === 'index.html') {
      return DongHomeIcon;
    }
    if (DongFile === 'chat.html') {
      return DongChatIcon;
    }
    if (DongFile === 'knowledge.html') {
      return DongKbIcon;
    }
    return DongPageIcon;
  }

  // 渲染页面导航卡片
  function DongRenderPages() {
    const DongPageList = document.getElementById('DongPageList');
    const DongPageCount = document.getElementById('DongPageCount');
    if (!DongPageList) {
      return;
    }

    DongPageList.innerHTML = DongPages.map(function (DongItem) {
      const DongIcon = DongPickIcon(DongItem.DongPageFile);
      return (
        '<li class="DongPageItem">' +
          '<a class="DongPageLink" href="' + DongItem.DongPageFile + '">' +
            '<span class="DongPageIcon">' + DongIcon + '</span>' +
            '<span class="DongPageBody">' +
              '<span class="DongPageTitle">' + DongItem.DongPageName +
                '<span class="DongPageState">' + DongItem.DongPageState + '</span>' +
              '</span>' +
              '<span class="DongPageDesc">' + DongItem.DongPageDesc + '</span>' +
            '</span>' +
            '<span class="DongPageArrow">&#8594;</span>' +
          '</a>' +
        '</li>'
      );
    }).join('');

    if (DongPageCount) {
      DongPageCount.textContent = '共 ' + DongPages.length + ' 个页面';
    }

    console.log('[DongIndex] 页面清单：', DongPages);
  }

  /* ==================== canvas 粒子网络背景 ==================== */
  function DongInitBackground() {
    const DongCanvas = document.getElementById('DongCanvasBackground');
    if (!DongCanvas) {
      return;
    }

    const DongCtx = DongCanvas.getContext('2d');
    const DongReduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const DongPointer = { DongX: null, DongY: null, DongActive: false };
    const DongLinkDistance = 132;
    let DongWidth = 0;
    let DongHeight = 0;
    let DongParticles = [];

    function DongCreateParticles() {
      const DongTotal = Math.min(110, Math.max(36, Math.round((DongWidth * DongHeight) / 17000)));
      DongParticles = [];
      for (let DongIndex = 0; DongIndex < DongTotal; DongIndex++) {
        DongParticles.push({
          DongX: Math.random() * DongWidth,
          DongY: Math.random() * DongHeight,
          DongVx: (Math.random() - 0.5) * 0.42,
          DongVy: (Math.random() - 0.5) * 0.42,
          DongRadius: Math.random() * 1.7 + 0.9,
          DongAlpha: Math.random() * 0.45 + 0.22,
          DongGold: Math.random() > 0.45,
        });
      }
    }

    function DongResizeCanvas() {
      const DongDpr = window.devicePixelRatio || 1;
      DongWidth = window.innerWidth;
      DongHeight = window.innerHeight;
      DongCanvas.width = Math.floor(DongWidth * DongDpr);
      DongCanvas.height = Math.floor(DongHeight * DongDpr);
      DongCanvas.style.width = DongWidth + 'px';
      DongCanvas.style.height = DongHeight + 'px';
      DongCtx.setTransform(DongDpr, 0, 0, DongDpr, 0, 0);
      DongCreateParticles();
    }

    function DongMoveParticles() {
      for (let DongI = 0; DongI < DongParticles.length; DongI++) {
        const DongP = DongParticles[DongI];
        DongP.DongX += DongP.DongVx;
        DongP.DongY += DongP.DongVy;

        if (DongP.DongX < -30) {
          DongP.DongX = DongWidth + 30;
        } else if (DongP.DongX > DongWidth + 30) {
          DongP.DongX = -30;
        }

        if (DongP.DongY < -30) {
          DongP.DongY = DongHeight + 30;
        } else if (DongP.DongY > DongHeight + 30) {
          DongP.DongY = -30;
        }
      }
    }

    function DongDrawLinks() {
      for (let DongI = 0; DongI < DongParticles.length; DongI++) {
        const DongA = DongParticles[DongI];
        for (let DongJ = DongI + 1; DongJ < DongParticles.length; DongJ++) {
          const DongB = DongParticles[DongJ];
          const DongDx = DongA.DongX - DongB.DongX;
          const DongDy = DongA.DongY - DongB.DongY;
          const DongDistance = Math.sqrt(DongDx * DongDx + DongDy * DongDy);

          if (DongDistance < DongLinkDistance) {
            const DongOpacity = (1 - DongDistance / DongLinkDistance) * 0.22;
            DongCtx.strokeStyle = 'rgba(255, 218, 0, ' + DongOpacity.toFixed(3) + ')';
            DongCtx.lineWidth = 0.7;
            DongCtx.beginPath();
            DongCtx.moveTo(DongA.DongX, DongA.DongY);
            DongCtx.lineTo(DongB.DongX, DongB.DongY);
            DongCtx.stroke();
          }
        }
      }
    }

    function DongDrawPointerLinks() {
      if (!DongPointer.DongActive) {
        return;
      }

      for (let DongI = 0; DongI < DongParticles.length; DongI++) {
        const DongP = DongParticles[DongI];
        const DongDx = DongP.DongX - DongPointer.DongX;
        const DongDy = DongP.DongY - DongPointer.DongY;
        const DongDistance = Math.sqrt(DongDx * DongDx + DongDy * DongDy);

        if (DongDistance < 170) {
          const DongOpacity = (1 - DongDistance / 170) * 0.5;
          DongCtx.strokeStyle = 'rgba(255, 255, 255, ' + DongOpacity.toFixed(3) + ')';
          DongCtx.lineWidth = 0.8;
          DongCtx.beginPath();
          DongCtx.moveTo(DongPointer.DongX, DongPointer.DongY);
          DongCtx.lineTo(DongP.DongX, DongP.DongY);
          DongCtx.stroke();
        }
      }
    }

    function DongDrawDots() {
      for (let DongI = 0; DongI < DongParticles.length; DongI++) {
        const DongP = DongParticles[DongI];
        DongCtx.beginPath();
        DongCtx.arc(DongP.DongX, DongP.DongY, DongP.DongRadius, 0, Math.PI * 2);
        DongCtx.fillStyle = DongP.DongGold
          ? 'rgba(255, 218, 0, ' + DongP.DongAlpha + ')'
          : 'rgba(255, 255, 255, ' + DongP.DongAlpha * 0.8 + ')';
        DongCtx.fill();
      }
    }

    function DongDrawFrame() {
      DongCtx.clearRect(0, 0, DongWidth, DongHeight);
      DongMoveParticles();
      DongDrawLinks();
      DongDrawPointerLinks();
      DongDrawDots();
      window.requestAnimationFrame(DongDrawFrame);
    }

    window.addEventListener('resize', DongResizeCanvas);
    window.addEventListener('pointermove', function (DongEvent) {
      DongPointer.DongX = DongEvent.clientX;
      DongPointer.DongY = DongEvent.clientY;
      DongPointer.DongActive = true;
    });
    window.addEventListener('pointerleave', function () {
      DongPointer.DongActive = false;
    });

    DongResizeCanvas();

    if (DongReduceMotion) {
      DongCtx.clearRect(0, 0, DongWidth, DongHeight);
      DongDrawLinks();
      DongDrawDots();
      return;
    }

    DongDrawFrame();
  }

  // 初始化
  DongRenderPages();
  DongInitBackground();
})();
