/**
 * 姓名：董琦媛 | 学号：24001010728 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 生成《三级项目报告》docx，对照指导书 20 个评分项逐项说明
 */
const DongFs = require('fs');
const DongPath = require('path');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, ImageRun,
  AlignmentType, HeadingLevel, BorderStyle, WidthType, ShadingType, PageBreak,
  LevelFormat,
} = require(DongPath.join(__dirname, '..', 'node_modules', 'docx'));

const DongRoot = DongPath.join(__dirname, '..', '..');
const DongEv = DongPath.join(DongRoot, 'evidence');

// 通用边框
const DongBorder = { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' };
const DongBorders = { top: DongBorder, bottom: DongBorder, left: DongBorder, right: DongBorder };

// 段落辅助
function DongP(DongText, DongOpts) {
  DongOpts = DongOpts || {};
  return new Paragraph({
    spacing: { after: 120 },
    alignment: DongOpts.align || AlignmentType.LEFT,
    children: [new TextRun({ text: DongText, bold: !!DongOpts.bold, size: DongOpts.size || 22 })],
  });
}

// 标题
function DongH1(DongText) {
  return new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(DongText)] });
}
function DongH2(DongText) {
  return new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(DongText)] });
}

// 图片
function DongImg(DongFileName, DongWidth, DongHeight) {
  const DongFile = DongPath.join(DongEv, DongFileName);
  if (!DongFs.existsSync(DongFile)) {
    return DongP('[缺少截图：' + DongFileName + ']');
  }
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 120, after: 60 },
    children: [new ImageRun({
      type: 'jpg',
      data: DongFs.readFileSync(DongFile),
      transformation: { width: DongWidth || 450, height: DongHeight || 280 },
    })],
  });
}

// 表格单元格
function DongCell(DongText, DongWidth, DongBold, DongShading) {
  return new TableCell({
    borders: DongBorders,
    width: { size: DongWidth, type: WidthType.DXA },
    shading: DongShading ? { fill: DongShading, type: ShadingType.CLEAR } : undefined,
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    children: [new Paragraph({ children: [new TextRun({ text: DongText, bold: !!DongBold, size: 20 })] })],
  });
}

// 表格行
function DongRow(DongCells, DongHeader) {
  return new TableRow({
    cantSplit: true,
    children: DongCells.map(function (DongC, DongI) {
      return DongCell(DongC, [1200, 3000, 4000, 1160][DongI] || 2000, DongHeader, DongHeader ? 'D5E8F0' : undefined);
    }),
  });
}

// ============ 报告内容 ============
const DongChildren = [];

// 封面
DongChildren.push(new Paragraph({
  alignment: AlignmentType.CENTER,
  spacing: { before: 3000, after: 400 },
  children: [new TextRun({ text: '大连东软信息学院', size: 36, bold: true })],
}));
DongChildren.push(new Paragraph({
  alignment: AlignmentType.CENTER,
  spacing: { after: 800 },
  children: [new TextRun({ text: '《高级网页设计I》三级项目报告', size: 32, bold: true })],
}));
DongChildren.push(new Paragraph({
  alignment: AlignmentType.CENTER,
  spacing: { after: 200 },
  children: [new TextRun({ text: '——闲鱼二手交易平台', size: 28 })],
}));
DongChildren.push(new Paragraph({
  alignment: AlignmentType.CENTER,
  spacing: { before: 2000, after: 200 },
  children: [new TextRun({ text: '学  号：24001010728', size: 24 })],
}));
DongChildren.push(new Paragraph({
  alignment: AlignmentType.CENTER,
  spacing: { after: 200 },
  children: [new TextRun({ text: '姓  名：董琦媛', size: 24 })],
}));
DongChildren.push(new Paragraph({
  alignment: AlignmentType.CENTER,
  spacing: { after: 200 },
  children: [new TextRun({ text: '班  级：计算机xxx（请补）', size: 24 })],
}));
DongChildren.push(new Paragraph({
  alignment: AlignmentType.CENTER,
  spacing: { after: 200 },
  children: [new TextRun({ text: '课程编号：52001CC0DM', size: 24 })],
}));
DongChildren.push(new Paragraph({ children: [new PageBreak()] }));

// 一、项目概述
DongChildren.push(DongH1('一、项目概述'));
DongChildren.push(DongP('项目名称：闲鱼二手交易平台（模仿闲鱼）'));
DongChildren.push(DongP('项目类别：模仿类'));
DongChildren.push(DongP('技术栈：原生 HTML5 / CSS3 / JavaScript（ES6+），Node.js + Express，MySQL 8.0，ECharts（本地引入），七牛云 OpenAI 兼容大模型接口。'));
DongChildren.push(DongP('GitHub 仓库：https://github.com/7qiy/- （公开，6 次提交）'));
DongChildren.push(DongP('运行环境：Node.js 24+、MySQL 8.0、Chrome / Edge 浏览器，后端端口固定 8728。'));
DongChildren.push(DongP('测试账号：dongqiuyuan / 123456（含后台权限）。'));

// 二、网站总体设计
DongChildren.push(DongH1('二、网站总体设计'));
DongChildren.push(DongH2('2.1 前台页面清单（共 10 页，满足 ≥8 页要求）'));
DongChildren.push(new Table({
  width: { size: 100, type: WidthType.PERCENTAGE },
  columnWidths: [1500, 2000, 4000, 1860],
  rows: [
    DongRow(['页面', '文件名', '主要内容', '技术要点'], true),
    DongRow(['首页', 'index.html', '项目信息、Canvas 粒子背景、页面导航', 'Canvas + 导航渲染']),
    DongRow(['商品列表', 'list.html', '轮播图、分类 tab、商品卡片、分页', 'Grid 布局 + 接口驱动']),
    DongRow(['商品详情', 'detail.html', 'URL 传参 id、商品主图、价格、描述、相关推荐', 'location.search 取参']),
    DongRow(['搜索结果', 'search.html', '关键词搜索、结果列表、分页', 'fetch 调用搜索接口']),
    DongRow(['登录', 'login.html', '用户名密码登录、表单校验', 'token 持久化']),
    DongRow(['注册', 'register.html', '用户名/昵称/手机号/密码校验', '正则校验']),
    DongRow(['个人中心', 'profile.html', '用户信息、发布商品数', '401 拦截']),
    DongRow(['后台管理', 'admin.html', '仪表盘、商品/分类/用户管理', 'ECharts + CRUD']),
    DongRow(['在线客服', 'chat.html', 'AI 多轮对话、会话列表、历史回放', 'LLM 调用']),
    DongRow(['知识库', 'knowledge.html', '文档上传、RAG 问答、引用来源', '文档解析']),
  ],
}));

DongChildren.push(DongH2('2.2 目录结构'));
DongChildren.push(DongP('前端：frontend/ 下分 css/、js/、fonts/、images/，HTML 根目录平铺；后端：backend/ 下分 routes/、models/、utils/、seed/、scripts/，源码、接口文档、数据库文档、SQL 导出文件齐全，无 CDN、无第三方前端库。'));

DongChildren.push(DongH2('2.3 项目规范与命名'));
DongChildren.push(DongP('所有 CSS 类名、JS 变量/函数、数据库表名均以 Dong 开头（如 DongGoods、DongCategory、DongChatCompletion）；根目录提供 agents.md 项目规则文件；每个文件头部含「姓名：董琦媛 | 学号：24001010728 | 时间 | 大模型」注释块。'));

// 三、页面相似度与视觉
DongChildren.push(DongH1('三、页面相似度与视觉设计'));
DongChildren.push(DongP('本项目走「模仿闲鱼」路径，参考闲鱼 APP 的橙色主色调（#ff5a1f）、白色卡片、网格商品流、底部安全区等视觉特征，保留其「发布闲置、低价好物」的业务定位。'));
DongChildren.push(DongImg('page-list.jpg', 450, 280));
DongChildren.push(DongP('图 1：商品列表页（轮播图 + 分类 tab + 真实商品图卡片）', { align: AlignmentType.CENTER }));

// 四、列表与详情
DongChildren.push(DongH1('四、列表与列表详情'));
DongChildren.push(DongH2('4.1 列表页'));
DongChildren.push(DongP('list.html 调用 GET /api/goods/list 接口，返回分页数据（DongTotal / DongPage / DongSize / DongList），前端用 Grid 渲染商品卡片；支持分类 tab 切换（GET /api/goods/list?categoryId=1）与底部分页。'));
DongChildren.push(DongH2('4.2 详情页（URL 传参）'));
DongChildren.push(DongP('detail.html 通过 new URLSearchParams(location.search).get("id") 取商品 ID，调用 GET /api/goods/detail?id=1，返回主商品信息与同分类相关推荐；后端同时将 DongViewCount 浏览量 +1（测试时 288→289）。'));
DongChildren.push(DongImg('page-detail.jpg', 450, 280));
DongChildren.push(DongP('图 2：商品详情页（URL 传参 id=15，含主图、价格、卖家、相关推荐）', { align: AlignmentType.CENTER }));

// 五、JS 效果与动画
DongChildren.push(DongH1('五、JavaScript 效果与动画'));
DongChildren.push(DongH2('5.1 JS 效果清单（共 6 个，覆盖轮播 / tab / 滚动监听 / 本地存储 / 表单校验 / 搜索过滤）'));
DongChildren.push(new Table({
  width: { size: 100, type: WidthType.PERCENTAGE },
  columnWidths: [800, 2000, 3500, 2560],
  rows: [
    DongRow(['#', '效果', '用途', '触发方式'], true),
    DongRow(['1', '轮播图', 'list.html 顶部三张 Banner 自动轮播', 'setInterval 3.5s + 指示点点击']),
    DongRow(['2', 'tab 选项卡', 'list.html 分类切换（全部/手机数码/…）', 'click 事件 + 接口重查']),
    DongRow(['3', '滚动监听', '全站返回顶部按钮', 'window scroll 事件 + scrollY>300']),
    DongRow(['4', '本地存储', '登录 token 持久化', 'localStorage.setItem / getItem']),
    DongRow(['5', '表单校验', 'login/register 页用户名、手机号正则', 'submit 事件 + 前端提示']),
    DongRow(['6', '搜索过滤', '顶部搜索框、后台商品/用户搜索', 'keyup Enter 触发 fetch']),
  ],
}));

DongChildren.push(DongH2('5.2 动画清单（共 3 处，覆盖 canvas / transition / animation）'));
DongChildren.push(new Table({
  width: { size: 100, type: WidthType.PERCENTAGE },
  columnWidths: [800, 1800, 3500, 2760],
  rows: [
    DongRow(['#', '类型', '位置', '触发与参数'], true),
    DongRow(['1', 'canvas', 'index.html 粒子背景', '页面加载 + requestAnimationFrame']),
    DongRow(['2', 'transition', '商品卡片 hover 上浮', 'transform translateY(-4px) 0.25s ease']),
    DongRow(['3', 'animation', '列表页轮播指示点呼吸', 'DongFadeIn keyframes 0.4s ease both']),
  ],
}));

// 六、数据与接口
DongChildren.push(DongH1('六、数据与接口设计'));
DongChildren.push(DongP('前后端分离，统一 JSON 响应格式 { code, msg, data }，code=0 表示成功。主数据来自 MySQL 8.0 数据库 DongXianyu，共 6 张表。'));

DongChildren.push(DongH2('6.1 数据库表（每表 ≥8 条测试数据）'));
DongChildren.push(new Table({
  width: { size: 100, type: WidthType.PERCENTAGE },
  columnWidths: [2500, 3500, 2000, 860],
  rows: [
    DongRow(['表名', '说明', '测试数据', '导出'], true),
    DongRow(['DongCategory', '商品分类', '8 条', 'DongXianyu.sql']),
    DongRow(['DongUser', '用户（MD5 密码）', '8 条', 'DongXianyu.sql']),
    DongRow(['DongGoods', '商品', '15 条', 'DongXianyu.sql']),
    DongRow(['DongSession', 'AI 会话', '8 条', 'DongXianyu.sql']),
    DongRow(['DongMessage', 'AI 消息', '24 条', 'DongXianyu.sql']),
    DongRow(['DongKnowledgeDoc', '知识库文档', '10 条', 'DongXianyu.sql']),
  ],
}));

DongChildren.push(DongH2('6.2 接口清单（共 16 个，含列表/详情/搜索）'));
DongChildren.push(DongP('前台：GET /api/goods/list（分页+分类）、GET /api/goods/detail?id=、GET /api/goods/search?kw=、GET /api/category/list。'));
DongChildren.push(DongP('用户：POST /api/user/register、POST /api/user/login、GET /api/user/profile。'));
DongChildren.push(DongP('后台（需 token）：/api/admin/goods/{list,add,update,delete}、/api/admin/category/{list,add,delete}、/api/admin/user/{list,delete}、/api/admin/stat/overview。'));
DongChildren.push(DongP('AI：POST /api/ai/chat、/api/kb/{upload,list,:id,ask}。'));

DongChildren.push(DongH2('6.3 数据库截图'));
DongChildren.push(DongImg('report-db.png', 450, 280));
DongChildren.push(DongP('图 3：MySQL dongxianyu 库三张主表与查询结果', { align: AlignmentType.CENTER }));

// 七、登录注册与后台
DongChildren.push(DongH1('七、登录注册与后台管理'));
DongChildren.push(DongH2('7.1 登录与注册'));
DongChildren.push(DongP('login.html / register.html 含正则校验（用户名 3-20 位、手机号 1[3-9] 开头 11 位、密码 ≥6 位）；登录成功后后端生成随机 token（tok_xxx）写入 localStorage，刷新页面保持登录；密码用 MD5 哈希存储，不存明文。'));
DongChildren.push(DongImg('page-login.jpg', 450, 280));
DongChildren.push(DongP('图 4：登录页（测试账号 dongqiuyuan / 123456 登录成功跳转首页）', { align: AlignmentType.CENTER }));

DongChildren.push(DongH2('7.2 后台鉴权'));
DongChildren.push(DongP('所有 /api/admin/* 接口经 DongUserRoute.DongRequireAuth 中间件校验 token，未携带或 token 无效时返回 { code: 401, msg: "未登录，请先登录" }；前端 DongFetch 统一拦截 401 并跳转 login.html。'));

DongChildren.push(DongH2('7.3 后台实体管理（3 实体 CRUD + 搜索 + 分页）'));
DongChildren.push(DongP('商品：列表/搜索/分页/新增/编辑/删除；分类：列表/新增/删除；用户：列表/搜索/分页/删除。'));
DongChildren.push(DongImg('page-admin-goods.jpg', 450, 280));
DongChildren.push(DongP('图 5：后台商品管理（表格、搜索框、分页、新增/编辑/删除按钮）', { align: AlignmentType.CENTER }));

DongChildren.push(DongH2('7.4 仪表盘（ECharts 真实数据）'));
DongChildren.push(DongP('GET /api/admin/stat/overview 返回三个统计值（商品/用户/分类总数）+ 分类商品数（饼图）+ 近 7 天新增商品（柱状图）；ECharts 已本地下载到 frontend/js/echarts.min.js，无 CDN。'));
DongChildren.push(DongImg('page-admin.jpg', 450, 280));
DongChildren.push(DongP('图 6：后台仪表盘（统计卡片 + 饼图 + 柱状图，数据来自接口）', { align: AlignmentType.CENTER }));

// 八、LLM 调用
DongChildren.push(DongH1('八、LLM 调用'));
DongChildren.push(DongH2('8.1 调用目的与方式'));
DongChildren.push(DongP('目的：为平台接入 AI 在线客服（多轮问答）与 RAG 知识库（上传交易规则文档后回答具体问题）。'));
DongChildren.push(DongP('方式：后端 Express 代理调用七牛云 OpenAI 兼容接口（https://api.qnaigc.com/v1，模型 deepseek/deepseek-v4.1-flash），API Key 仅保存在 backend/.env（LLM_API_KEY），前端不可见；统一响应 { code, msg, data }。'));
DongChildren.push(DongH2('8.2 发送与接收截图'));
DongChildren.push(DongP('浏览器控制台（F12）打印每轮发送给后端的 messages 与后端返回的完整数据：'));
DongChildren.push(DongImg('report-console-prompt.png', 450, 260));
DongChildren.push(DongP('图 7：浏览器控制台 - 实际发送给大模型的 messages（含 system 人设）', { align: AlignmentType.CENTER }));
DongChildren.push(DongImg('report-console-reply.png', 450, 260));
DongChildren.push(DongP('图 8：浏览器控制台 - 后端返回的完整数据（code/model/reply）', { align: AlignmentType.CENTER }));
DongChildren.push(DongImg('report-terminal.png', 450, 260));
DongChildren.push(DongP('图 9：后端终端 - 发送给大模型 / 收到大模型的完整 JSON', { align: AlignmentType.CENTER }));

DongChildren.push(DongH2('8.3 对话演示（3 轮上下文）'));
DongChildren.push(DongImg('chat-3轮对话-顶部.jpg', 450, 260));
DongChildren.push(DongP('图 10：在线客服 3 轮对话顶部（看得出来上下文）', { align: AlignmentType.CENTER }));
DongChildren.push(DongImg('chat-3轮对话-底部.jpg', 450, 260));
DongChildren.push(DongP('图 11：在线客服 3 轮对话底部', { align: AlignmentType.CENTER }));

DongChildren.push(DongH2('8.4 RAG 知识库'));
DongChildren.push(DongP('knowledge.html 支持上传 doc/docx/pptx/pdf/txt，后端解析后按关键词分块检索，问答时返回 DongSources 引用来源。'));
DongChildren.push(DongImg('report-knowledge.png', 450, 260));
DongChildren.push(DongP('图 12：知识库页面（文件列表 + 问答 + 引用来源）', { align: AlignmentType.CENTER }));

// 九、开发过程记录
DongChildren.push(DongH1('九、开发过程记录'));
DongChildren.push(DongH2('9.1 提示词记录'));
DongChildren.push(DongP('Dongqy_prompt.md 共记录 15+ 条提示词（含时间、提示词全文、使用模型 DeepSeek-V4.1-Flash），覆盖：项目初始化、AGENTS.md 规则制定、AI 聊天页、RAG 知识库、会话持久化、商品/用户/后台 CRUD、商品图生成等关键节点。'));
DongChildren.push(DongH2('9.2 接口文档'));
DongChildren.push(DongP('backend/Dongqy_interface.md 按执行顺序追加，每条含接口路径、HTTP 方法、请求参数示例、响应 JSON 示例、修改时间。'));
DongChildren.push(DongH2('9.3 数据库文档'));
DongChildren.push(DongP('backend/Dongqy_database.md 按执行顺序追加建表 SQL 与每表测试数据 INSERT；同时提供 backend/DongXianyu.sql 完整导出文件，可在新机器上一键导入重建数据库。'));

// 十、发布与测试
DongChildren.push(DongH1('十、项目发布与测试'));
DongChildren.push(DongH2('10.1 Git 发布'));
DongChildren.push(DongP('GitHub 仓库：https://github.com/7qiy/- ，公开可 clone；共 6 次提交，message 采用 Conventional Commits 风格（feat: / docs: / chore:），粒度与功能对应（初始化 → AI 聊天 → RAG → 会话持久化 → 商品/后台 → 商品图替换）。'));
DongChildren.push(DongH2('10.2 安全自查'));
DongChildren.push(DongP('.gitignore 已排除 node_modules/、.env、uploads/、data/；前端代码中无 API Key；ECharts 已本地下载；无 CDN 引用；源码包不含 node_modules。'));
DongChildren.push(DongH2('10.3 浏览器兼容'));
DongChildren.push(DongP('已在 Chrome / Edge 实测，不同视口宽度下使用 Flex/Grid 自适应，窄屏（<900px）导航自动收起、后台侧栏横排、详情页单列。'));

// 十一、扩展技术与创新
DongChildren.push(DongH1('十一、扩展技术与创新点'));
DongChildren.push(new Paragraph({ numbering: { reference: 'bullets', level: 0 }, children: [new TextRun('RAG 知识库：上传 doc/docx/pptx/pdf/txt 文档，本地分块 + 关键词检索，回答附带引用来源。')] }));
DongChildren.push(new Paragraph({ numbering: { reference: 'bullets', level: 0 }, children: [new TextRun('AI 会话持久化：MySQL 落库，支持会话重命名、删除、历史回放。')] }));
DongChildren.push(new Paragraph({ numbering: { reference: 'bullets', level: 0 }, children: [new TextRun('真实商品图：15 件商品均使用文生图生成对应白底产品图，非 emoji 占位。')] }));
DongChildren.push(new Paragraph({ numbering: { reference: 'bullets', level: 0 }, children: [new TextRun('401 统一拦截：前端 DongFetch 包装 fetch，自动附加 token、统一处理 401。')] }));

// 十二、项目总结
DongChildren.push(DongH1('十二、项目总结'));
DongChildren.push(DongP('通过本次三级项目，我完整实践了一个全栈二手交易网站的开发流程：从需求拆解、数据库设计、前后端接口约定，到前台页面、后台管理、AI 能力接入，再到 Git 发布与项目报告撰写。最大的收获是理解了「前后端分离 + 接口契约 + 数据驱动渲染」的工程化思路，以及如何在受限条件（无 CDN、密钥保密、免费大模型限额）下合理设计降级方案（429 自动重试、本地 ECharts、token 内存存储）。'));
DongChildren.push(DongP('提示词优化说明：最初让 AI 直接生成客服回答，回答过于宽泛且偶尔提及淘宝等竞品；后来在系统提示词中明确了「闲鱼在线客服人设、只围绕闲鱼业务、遇到规则问题转接人工、不要编造官方规则」四条约束，回答的针对性与准确性显著提升。对比不同模型时，qiniu/conatus-free 经常触发 429 限流，改用 deepseek/deepseek-v4.1-flash 后响应稳定、回答质量更高，说明在生产环境中模型选型与限流策略同样重要。'));

// ============ 生成文档 ============
const DongDoc = new Document({
  styles: {
    default: {
      document: {
        run: {
          font: { ascii: 'Arial', hAnsi: 'Arial', eastAsia: 'Microsoft YaHei' },
          size: 22,
        },
      },
    },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 32, bold: true, font: { ascii: 'Arial', hAnsi: 'Arial', eastAsia: 'Microsoft YaHei' } },
        paragraph: { spacing: { before: 360, after: 200 }, outlineLevel: 0, keepNext: false, keepLines: false } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 26, bold: true, font: { ascii: 'Arial', hAnsi: 'Arial', eastAsia: 'Microsoft YaHei' } },
        paragraph: { spacing: { before: 240, after: 160 }, outlineLevel: 1, keepNext: false, keepLines: false } },
    ],
  },
  numbering: {
    config: [
      { reference: 'bullets',
        levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
    ],
  },
  sections: [{
    properties: {
      page: {
        size: { width: 11906, height: 16838 },
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
      },
    },
    children: DongChildren,
  }],
});

Packer.toBuffer(DongDoc).then(function (DongBuffer) {
  const DongOut = DongPath.join(DongRoot, '24001010728-董琦媛-三级项目报告.docx');
  DongFs.writeFileSync(DongOut, DongBuffer);
  console.log('生成成功：' + DongOut + ' (' + DongBuffer.length + ' bytes)');
});
