/**
 * 姓名：董琦媛 | 学号：24001010728 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 后台管理：仪表盘（ECharts）+ 商品/分类/用户三实体 CRUD、搜索、分页
 */

(function () {
  'use strict';

  const DongMain = document.getElementById('DongAdminMain');
  const DongParams = new URLSearchParams(location.search);
  let DongCurrentTab = DongParams.get('tab') || 'stat';

  // 侧栏切换
  document.querySelectorAll('.DongSideTab').forEach(function (DongTab) {
    DongTab.addEventListener('click', function (DongE) {
      DongE.preventDefault();
      document.querySelectorAll('.DongSideTab').forEach(function (DongT) {
        DongT.classList.remove('DongActive');
      });
      DongTab.classList.add('DongActive');
      DongCurrentTab = DongTab.getAttribute('data-tab');
      DongRenderTab();
    });
  });

  function DongRenderTab() {
    if (DongCurrentTab === 'stat') DongRenderStat();
    if (DongCurrentTab === 'goods') DongRenderGoods();
    if (DongCurrentTab === 'category') DongRenderCategory();
    if (DongCurrentTab === 'user') DongRenderUser();
  }

  // ============ 仪表盘 ============
  async function DongRenderStat() {
    const DongResult = await window.DongCommon.DongFetch('/api/admin/stat/overview');
    if (DongResult.code !== 0) {
      DongMain.innerHTML = '<p style="color:#e74c3c;">' + DongResult.msg + '</p>';
      return;
    }

    const DongD = DongResult.data;
    DongMain.innerHTML =
      '<div class="DongStatRow">' +
        '<div class="DongStatCard"><h3>商品总数</h3><p>' + DongD.DongGoodsTotal + '</p></div>' +
        '<div class="DongStatCard"><h3>用户总数</h3><p>' + DongD.DongUserTotal + '</p></div>' +
        '<div class="DongStatCard"><h3>分类总数</h3><p>' + DongD.DongCategoryTotal + '</p></div>' +
      '</div>' +
      '<div class="DongChartRow">' +
        '<div class="DongChartBox" id="DongChartCategory"></div>' +
        '<div class="DongChartBox" id="DongChartDaily"></div>' +
      '</div>';

    // 分类商品数饼图（真实接口数据）
    const DongCategoryChart = echarts.init(document.getElementById('DongChartCategory'));
    DongCategoryChart.setOption({
      title: { text: '各分类商品数量', left: 'center' },
      tooltip: { trigger: 'item' },
      series: [{
        type: 'pie',
        radius: '55%',
        data: DongD.DongCategoryStats.map(function (DongS) {
          return { name: DongS.DongName, value: DongS.DongCount };
        }),
      }],
    });

    // 近 7 天新增商品柱状图
    const DongDailyChart = echarts.init(document.getElementById('DongChartDaily'));
    DongDailyChart.setOption({
      title: { text: '近 7 天新增商品', left: 'center' },
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'category',
        data: DongD.DongDailyStats.map(function (DongS) { return DongS.DongDate.slice(5); }),
      },
      yAxis: { type: 'value', minInterval: 1 },
      series: [{
        type: 'bar',
        data: DongD.DongDailyStats.map(function (DongS) { return DongS.DongCount; }),
        itemStyle: { color: '#ff5a1f' },
      }],
    });
  }

  // ============ 商品管理 ============
  let DongGoodsPage = 1;
  let DongGoodsKw = '';

  async function DongRenderGoods() {
    const DongResult = await window.DongCommon.DongFetch(
      '/api/admin/goods/list?page=' + DongGoodsPage + '&size=6&kw=' + encodeURIComponent(DongGoodsKw)
    );

    DongMain.innerHTML =
      '<div class="DongTableToolbar">' +
        '<input type="text" id="DongGoodsSearch" placeholder="搜索商品标题…" value="' + DongGoodsKw + '">' +
        '<button class="DongBtn DongBtnPrimary" onclick="DongAdminAddGoods()">+ 新增商品</button>' +
      '</div>' +
      '<table class="DongTable">' +
        '<thead><tr><th>ID</th><th>标题</th><th>分类</th><th>价格</th><th>成色</th><th>浏览</th><th>操作</th></tr></thead>' +
        '<tbody>' +
          (DongResult.data.DongList.map(function (DongG) {
            return '<tr><td>' + DongG.DongId + '</td><td>' + DongG.DongTitle + '</td><td>' + DongG.DongCategoryName +
              '</td><td>¥' + DongG.DongPrice + '</td><td>' + DongG.DongCondition + '</td><td>' + DongG.DongViewCount + '</td>' +
              '<td><button class="DongBtn DongBtnGhost" onclick="DongAdminEditGoods(' + DongG.DongId + ')">编辑</button>' +
              '<button class="DongBtn DongBtnDanger" onclick="DongAdminDelGoods(' + DongG.DongId + ')">删除</button></td></tr>';
          }).join('') || '<tr><td colspan="7" style="text-align:center;color:#999;">暂无数据</td></tr>') +
        '</tbody>' +
      '</table>' +
      '<div class="DongPagination" id="DongGoodsPage"></div>';

    // 搜索框回车
    document.getElementById('DongGoodsSearch').addEventListener('keydown', function (DongE) {
      if (DongE.key === 'Enter') {
        DongGoodsKw = DongE.target.value.trim();
        DongGoodsPage = 1;
        DongRenderGoods();
      }
    });

    // 分页
    const DongTotalPages = Math.ceil(DongResult.data.DongTotal / 6);
    let DongPageHtml = '';
    for (let DongI = 1; DongI <= DongTotalPages; DongI++) {
      DongPageHtml += '<button class="' + (DongI === DongGoodsPage ? 'DongActive' : '') + '" data-page="' + DongI + '">' + DongI + '</button>';
    }
    document.getElementById('DongGoodsPage').innerHTML = DongPageHtml;
    document.querySelectorAll('#DongGoodsPage button').forEach(function (DongBtn) {
      DongBtn.addEventListener('click', function () {
        DongGoodsPage = parseInt(DongBtn.getAttribute('data-page'));
        DongRenderGoods();
      });
    });
  }

  window.DongAdminAddGoods = async function () {
    const DongTitle = prompt('请输入商品标题');
    if (!DongTitle) return;
    const DongCategoryId = prompt('请输入分类 ID（1-8）', '1');
    const DongPrice = prompt('请输入价格', '0');
    const DongResult = await window.DongCommon.DongFetch('/api/admin/goods/add', {
      method: 'POST',
      body: JSON.stringify({ DongTitle: DongTitle, DongCategoryId: parseInt(DongCategoryId), DongPrice: parseFloat(DongPrice), DongCondition: '全新', DongSeller: 'admin' }),
    });
    alert(DongResult.msg);
    DongRenderGoods();
  };

  window.DongAdminEditGoods = async function (DongId) {
    const DongTitle = prompt('修改标题');
    if (!DongTitle) return;
    const DongPrice = prompt('修改价格');
    const DongResult = await window.DongCommon.DongFetch('/api/admin/goods/update', {
      method: 'PUT',
      body: JSON.stringify({ DongId: DongId, DongTitle: DongTitle, DongCategoryId: 1, DongPrice: parseFloat(DongPrice), DongCondition: '全新', DongDescription: '' }),
    });
    alert(DongResult.msg);
    DongRenderGoods();
  };

  window.DongAdminDelGoods = async function (DongId) {
    if (!confirm('确认删除？')) return;
    const DongResult = await window.DongCommon.DongFetch('/api/admin/goods/delete?id=' + DongId, { method: 'DELETE' });
    alert(DongResult.msg);
    DongRenderGoods();
  };

  // ============ 分类管理 ============
  async function DongRenderCategory() {
    const DongResult = await window.DongCommon.DongFetch('/api/admin/category/list');

    DongMain.innerHTML =
      '<div class="DongTableToolbar">' +
        '<h3>分类管理</h3>' +
        '<button class="DongBtn DongBtnPrimary" onclick="DongAdminAddCategory()">+ 新增分类</button>' +
      '</div>' +
      '<table class="DongTable">' +
        '<thead><tr><th>ID</th><th>分类名</th><th>图标</th><th>排序</th><th>商品数</th><th>操作</th></tr></thead>' +
        '<tbody>' +
          DongResult.data.DongList.map(function (DongC) {
            return '<tr><td>' + DongC.DongId + '</td><td>' + DongC.DongName + '</td><td>' + DongC.DongIcon +
              '</td><td>' + DongC.DongSort + '</td><td>' + DongC.DongGoodsCount + '</td>' +
              '<td><button class="DongBtn DongBtnDanger" onclick="DongAdminDelCategory(' + DongC.DongId + ')">删除</button></td></tr>';
          }).join('') +
        '</tbody>' +
      '</table>';
  }

  window.DongAdminAddCategory = async function () {
    const DongName = prompt('请输入分类名');
    if (!DongName) return;
    const DongResult = await window.DongCommon.DongFetch('/api/admin/category/add', {
      method: 'POST',
      body: JSON.stringify({ DongName: DongName, DongIcon: 'icon-new', DongSort: 99 }),
    });
    alert(DongResult.msg);
    DongRenderCategory();
  };

  window.DongAdminDelCategory = async function (DongId) {
    if (!confirm('确认删除？')) return;
    const DongResult = await window.DongCommon.DongFetch('/api/admin/category/delete?id=' + DongId, { method: 'DELETE' });
    alert(DongResult.msg);
    DongRenderCategory();
  };

  // ============ 用户管理 ============
  let DongUserPage = 1;
  let DongUserKw = '';

  async function DongRenderUser() {
    const DongResult = await window.DongCommon.DongFetch(
      '/api/admin/user/list?page=' + DongUserPage + '&size=6&kw=' + encodeURIComponent(DongUserKw)
    );

    DongMain.innerHTML =
      '<div class="DongTableToolbar">' +
        '<input type="text" id="DongUserSearch" placeholder="搜索用户名/昵称…" value="' + DongUserKw + '">' +
        '<h3>用户管理</h3>' +
      '</div>' +
      '<table class="DongTable">' +
        '<thead><tr><th>ID</th><th>用户名</th><th>昵称</th><th>手机号</th><th>注册时间</th><th>操作</th></tr></thead>' +
        '<tbody>' +
          (DongResult.data.DongList.map(function (DongU) {
            return '<tr><td>' + DongU.DongId + '</td><td>' + DongU.DongUsername + '</td><td>' + DongU.DongNickname +
              '</td><td>' + (DongU.DongPhone || '-') + '</td><td>' + DongU.DongCreatedAt + '</td>' +
              '<td><button class="DongBtn DongBtnDanger" onclick="DongAdminDelUser(' + DongU.DongId + ')">删除</button></td></tr>';
          }).join('') || '<tr><td colspan="6" style="text-align:center;color:#999;">暂无数据</td></tr>') +
        '</tbody>' +
      '</table>' +
      '<div class="DongPagination" id="DongUserPage"></div>';

    document.getElementById('DongUserSearch').addEventListener('keydown', function (DongE) {
      if (DongE.key === 'Enter') {
        DongUserKw = DongE.target.value.trim();
        DongUserPage = 1;
        DongRenderUser();
      }
    });

    const DongTotalPages = Math.ceil(DongResult.data.DongTotal / 6);
    let DongPageHtml = '';
    for (let DongI = 1; DongI <= DongTotalPages; DongI++) {
      DongPageHtml += '<button class="' + (DongI === DongUserPage ? 'DongActive' : '') + '" data-page="' + DongI + '">' + DongI + '</button>';
    }
    document.getElementById('DongUserPage').innerHTML = DongPageHtml;
    document.querySelectorAll('#DongUserPage button').forEach(function (DongBtn) {
      DongBtn.addEventListener('click', function () {
        DongUserPage = parseInt(DongBtn.getAttribute('data-page'));
        DongRenderUser();
      });
    });
  }

  window.DongAdminDelUser = async function (DongId) {
    if (!confirm('确认删除该用户？')) return;
    const DongResult = await window.DongCommon.DongFetch('/api/admin/user/delete?id=' + DongId, { method: 'DELETE' });
    alert(DongResult.msg);
    DongRenderUser();
  };

  // 初始化
  DongRenderTab();
})();
