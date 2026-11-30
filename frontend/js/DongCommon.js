/**
 * 姓名：董琦媛 | 学号：24001010728 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 全站共用脚本：顶部导航渲染、登录态检测、搜索框、token 管理
 */

(function () {
  'use strict';

  const DongPages = [
    { name: '首页', href: 'index.html' },
    { name: '商品列表', href: 'list.html' },
    { name: '在线客服', href: 'chat.html' },
    { name: '知识库', href: 'knowledge.html' },
  ];

  // 渲染顶部导航
  function DongRenderTopbar() {
    const DongTopbar = document.getElementById('DongTopbar');
    if (!DongTopbar) return;

    const DongToken = localStorage.getItem('DongToken');
    const DongUser = JSON.parse(localStorage.getItem('DongUser') || 'null');

    const DongNavHtml = DongPages.map(function (DongP) {
      const DongCurrent = location.pathname.endsWith(DongP.href) || (DongP.href === 'index.html' && location.pathname.endsWith('/'));
      return '<a href="' + DongP.href + '" class="' + (DongCurrent ? 'DongActive' : '') + '">' + DongP.name + '</a>';
    }).join('');

    const DongUserHtml = DongToken
      ? '<a href="profile.html">' + (DongUser ? DongUser.DongNickname : '我的') + '</a><a href="admin.html">后台</a><a href="#" id="DongLogout">退出</a>'
      : '<a href="login.html">登录</a><a href="register.html">注册</a>';

    DongTopbar.innerHTML =
      '<div class="DongTopbarInner">' +
        '<a href="index.html" class="DongLogo">闲鱼<span>DongXianyu</span></a>' +
        '<nav class="DongNav">' + DongNavHtml + '</nav>' +
        '<div class="DongSearchBox">' +
          '<input type="text" id="DongTopSearch" placeholder="搜索闲置商品…">' +
          '<button id="DongTopSearchBtn">搜索</button>' +
        '</div>' +
        '<div class="DongTopUser">' + DongUserHtml + '</div>' +
      '</div>';

    // 退出登录
    const DongLogout = document.getElementById('DongLogout');
    if (DongLogout) {
      DongLogout.addEventListener('click', function (DongE) {
        DongE.preventDefault();
        localStorage.removeItem('DongToken');
        localStorage.removeItem('DongUser');
        location.href = 'index.html';
      });
    }

    // 顶部搜索
    const DongSearchBtn = document.getElementById('DongTopSearchBtn');
    const DongSearchInput = document.getElementById('DongTopSearch');
    function DongDoSearch() {
      const DongKw = DongSearchInput.value.trim();
      if (DongKw) {
        location.href = 'search.html?kw=' + encodeURIComponent(DongKw);
      }
    }
    DongSearchBtn.addEventListener('click', DongDoSearch);
    DongSearchInput.addEventListener('keydown', function (DongE) {
      if (DongE.key === 'Enter') DongDoSearch();
    });
  }

  // 渲染页脚
  function DongRenderFooter() {
    const DongFooter = document.getElementById('DongFooter');
    if (!DongFooter) return;
    DongFooter.innerHTML = '<p>董琦媛 · 24001010728 · 闲鱼二手交易平台 · 高级网页设计I 三级项目</p>';
  }

  // 返回顶部按钮（滚动监听）
  function DongInitBackTop() {
    const DongBtn = document.createElement('div');
    DongBtn.id = 'DongBackTop';
    DongBtn.textContent = '↑';
    DongBtn.style.cssText =
      'position:fixed;right:30px;bottom:40px;width:44px;height:44px;border-radius:50%;' +
      'background:#ff5a1f;color:#fff;display:none;align-items:center;justify-content:center;' +
      'font-size:20px;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,0.2);z-index:999;' +
      'transition:opacity 0.3s;';
    document.body.appendChild(DongBtn);

    window.addEventListener('scroll', function () {
      if (window.scrollY > 300) {
        DongBtn.style.display = 'flex';
      } else {
        DongBtn.style.display = 'none';
      }
    });

    DongBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 获取 token
  function DongGetToken() {
    return localStorage.getItem('DongToken');
  }

  // 带 token 的 fetch
  async function DongFetch(DongUrl, DongOptions) {
    const DongOpt = DongOptions || {};
    DongOpt.headers = DongOpt.headers || {};
    DongOpt.headers['Content-Type'] = 'application/json';
    const DongToken = DongGetToken();
    if (DongToken) {
      DongOpt.headers['Authorization'] = 'Bearer ' + DongToken;
    }
    const DongResp = await fetch(DongUrl, DongOpt);
    const DongJson = await DongResp.json();
    if (DongJson.code === 401) {
      localStorage.removeItem('DongToken');
      localStorage.removeItem('DongUser');
      if (!location.pathname.endsWith('login.html')) {
        location.href = 'login.html';
      }
    }
    return DongJson;
  }

  // 暴露给其他页面
  window.DongCommon = {
    DongFetch: DongFetch,
    DongGetToken: DongGetToken,
    DongInit: function () {
      DongRenderTopbar();
      DongRenderFooter();
      DongInitBackTop();
    },
  };

  // 页面加载时自动初始化
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.DongCommon.DongInit);
  } else {
    window.DongCommon.DongInit();
  }
})();
