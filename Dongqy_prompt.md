# 姓名：董琦媛 | 学号：24001010728 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash

## 提示词记录

### 2026-11-19 13:38 | DeepSeek-V4.1-Flash

在当前项目根目录创建 AGENTS.md，写入以下规则。

## 项目结构与技术栈
- 前端：frontend/ 目录
  - 原生 HTML、CSS、JavaScript，禁止使用任何第三方库、框架、CDN 链接
  - 目录结构：frontend/ 下建 css/、js/、fonts/、images/ 子目录；
    fonts/ 存放 iconfont 图标文件（如果有）
- 后端：backend/ 目录，Node.js + Express，RESTful+MVC 风格，
  所有接口以 /api/ 为前缀，端口固定为 8728，
  并以 express.static 托管 frontend/ 目录
  后端支持所有跨域访问。
- 后端依赖安装：优先 cnpm i 包名；失败或超时则使用 npm i 包名
- 数据库：MySQL （用户名 root、密码：root）：
- 数据库凭据写入 backend/.env（变量名：DB_USER、DB_PASSWORD、
  DB_HOST、DB_NAME），不得出现在代码或 AGENTS.md 中；
  .env 同时加入 .gitignore
- 根据后端的要求自行建立和修改数据库表，每张表建立后，插入至少 8 条有真实业务意义的测试数据

## 命名与注释
- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）
  一律以 Dong开头
- 每个文件头部包含注释块：
  姓名：董琦媛 | 学号：24001010728 | 时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}

## 记录文件（一律追加写入，禁止覆盖已有内容）
- Dongqy_prompt.md（项目根目录）：每次向 AI 发出开发指令后，
  追加记录：时间 | 提示词全文 | 大模型名称
- backend/Dongqy_interface.md：每次创建或修改接口后，追加：
  接口路径 | HTTP 方法 | 请求参数（含示例）|
  响应格式（含 JSON 示例）| 修改时间
- backend/Dongqy_database.md：每次建表、改表或插入数据后，
  按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），
  要求仅凭此文件即可在新机器上完整重建数据库
- 统一 JSON 响应格式：{ "code": 0, "msg": "提示信息", "data": {...} }，
  code=0 表示成功，非 0 表示失败

## 前端约定
- 服务器返回的数据和错误信息输出到浏览器控制台（console.log / console.error）；
- 新建 HTML 页面后，在 frontend/index.html 中追加超链接入口；
  文件名包含 detail 的页面除外

---

### 2026-11-19 13:50 | DeepSeek-V4.1-Flash

请初始化本项目：
1、 git init + .gitignore（排除 node_modules、.env）+ 首次提交
2、按 AGENTS.md 规则创建前后端目录骨架、安装依赖、
3、创建前端首页index.html，包括姓名董琦媛、学号24001010728、项目名称、项目类别（自选、模仿），所有完成的html页面的超链接。有canvas背景动画。主体是页面链接导航。页面美观。
4、创建readme.md，在根目录下，包括学号、姓名。

（项目名称确认：闲鱼二手交易平台；项目类别：模仿）

---

### 2026-11-19 13:56 | DeepSeek-V4.1-Flash

创建运行后台的bat文件，在根目录下。

---

### 2026-11-19 14:10 | DeepSeek-V4.1-Flash

创建技能 skill：提交到 GitHub，将本项目提交 commit 并 push 到 `https://github.com/7qiy/-.git`，使用已设置公钥。

---

### 2026-11-23 10:30 | DeepSeek-V4.1-Flash

创建AI聊天页面。
Api-key：sk-****（密钥已写入 backend/.env，此处脱敏）
curl --request POST \
  --url `https://api.siliconflow.cn/v1/chat/completions` \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -d '{
    "model": "deepseek-ai/DeepSeek-V4-Flash",
    "messages": [
      {"role": "system", "content": "你是一个有用的助手"},
      {"role": "user", "content": "你好，请介绍一下你自己"}
    ]
  }'

---

### 2026-11-23 13:45 | DeepSeek-V4.1-Flash

创建AI聊天页面。
Model ID：qiniu/conatus-free
Api-key：sk-****（已写入 backend/.env，不在记录中明文保存）
OpenAI BaseURL：`https://api.qnaigc.com/v1`，在控制台里输出发送给大模型的数据和从大模型接收到的数据。

---

### 2026-11-23 14:05 | DeepSeek-V4.1-Flash

四）使用七牛api-key完成在线客服：
创建AI聊天页面。
Model ID：qiniu/conatus-free
Api-key：sk-****（已写入 backend/.env，不在记录中明文保存）
OpenAI BaseURL：`https://api.qnaigc.com/v1`，在控制台里输出发送给大模型的数据和从大模型接收到的数据。

---

### 2026-11-23 14:25 | DeepSeek-V4.1-Flash

完成知识库文件上传功能，构建2个知识库文件，完成基于知识库的问答，支持doc和docx，ppt，完成知识库管理（RAG）：基于本地文件（如 PDF/TXT）上传、解析，构建专属自动客服或问答系统，包括知识库文件上传模块。在控制台输出发送给大模型的数据和接受自大模型的数据。

---

### 2026-11-23 14:45 | DeepSeek-V4.1-Flash

先写这个
1、浏览器的聊天界面（至少3轮对话，看得出上下文）
2、浏览器（F12/检查）：控制台打印 显示发送+接收数据

---

### 2026-11-23 15:05 | DeepSeek-V4.1-Flash

你帮我

（执行3轮对话演示、截图留存，并为429限流增加前端自动退避重试）

---

### 2026-11-23 15:30 | DeepSeek-V4.1-Flash

（上传《LLM应用设计-实验指导书.docx》）按实验指导书补齐项目：.env 变量名改为 LLM_API_KEY / LLM_BASE_URL / LLM_MODEL；新增 /api/ai/chat 路由（保留 /api/chat）；完善 README（环境要求、启动步骤、配置项、功能清单、接口一览）。

---

### 2026-11-23 15:30 | DeepSeek-V4.1-Flash

好的，先确认 MySQL 环境

---

### 2026-11-23 15:30 | DeepSeek-V4.1-Flash

按方案 2 执行，加上会话列表和历史回放功能

（实现 MySQL 数据层：DongSession 会话表、DongMessage 消息表、DongKnowledgeDoc 知识库文档表，各插入不少于 8 条测试数据；对话落库、会话列表、重命名、删除、历史回放接口与聊天页侧边栏）

---

### 2026-11-23 16:00 | DeepSeek-V4.1-Flash

（上传《LLM应用设计-项目报告.doc》模板）按模板填写项目报告：项目需求与实现、项目功能概述、AI 工具、大模型及版本、实现截图、提示词与返回信息测试、项目总结与提示词优化说明。

---

### 2026-11-25 10:20 | DeepSeek-V4.1-Flash

你写报告

（补齐报告所需的页面与控制台截图；qiniu/conatus-free 全局限流，改用同一 Key 下可用的 deepseek/deepseek-v4.1-flash 并重新演示、截图、写入报告）

---

### 2026-11-25 11:05 | DeepSeek-V4.1-Flash

报告要截的至少4张图
1、浏览器的聊天界面（至少3轮对话，看得出上下文）
2、后端终端：【发给大模型】+【模型返回】两行
3、浏览器（F12/检查） :控制台打印 显示发送+接收数据
4、数据库表内容

（在可见 PowerShell 窗口启动后端，真实发送对话后截取终端两段 JSON；用 mysql 查询三张表并截图；全部插入报告，图序重排为 1-8）

---

### 2026-11-30 10:30 | DeepSeek-V4.1-Flash

你全部都做了

（按《高级网页设计I 三级项目实验指导书》补齐：DongCategory/DongUser/DongGoods 三表 + 测试数据；商品列表/详情/搜索/分类 前台接口；用户注册/登录/个人中心接口；后台商品/分类/用户三实体 CRUD + 分页搜索 + 仪表盘统计接口；前端新增 list/detail/login/register/profile/search/admin 七个页面 + DongCommon.css/DongCommon.js 共用样式脚本 + 本地 echarts.min.js）

---
