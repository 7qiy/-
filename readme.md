<!-- 姓名：董琦媛 | 学号：24001010728 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash -->

# 闲鱼二手交易平台

- 学号：24001010728
- 姓名：董琦媛
- 项目名称：闲鱼二手交易平台
- 项目类别：模仿（闲鱼）
- 课程：高级网页设计I 三级项目
- GitHub：https://github.com/7qiy/-

## 技术栈

- 前端：原生 HTML、CSS、JavaScript（ES6+），ECharts 本地引入
- 后端：Node.js + Express（RESTful，端口 8728，`express.static` 托管前端）
- 大模型：七牛云 OpenAI 兼容接口（`https://api.qnaigc.com/v1`，模型 `deepseek/deepseek-v4.1-flash`）
- 数据库：MySQL 8.0（`DongXianyu`）

## 环境要求

- Node.js 24 及以上（内置 `fetch`）
- cnpm（或 npm）
- MySQL 8.0（用户名/密码见 `backend/.env`）
- Chrome / Edge 浏览器

## 目录结构

```
frontend/            前端页面（Express 静态托管）
  index.html         首页（导航 + Canvas 粒子动画）
  list.html          商品列表（轮播图 + 分类 tab + 分页）
  detail.html        商品详情（URL 传参）
  search.html        搜索结果
  login.html         登录
  register.html      注册
  profile.html       个人中心
  admin.html         后台管理（仪表盘 + 三实体 CRUD）
  chat.html          AI 在线客服
  knowledge.html     RAG 知识库
  css/ js/ fonts/ images/
backend/             后端服务
  server.js          入口
  routes/            路由（goods / user / admin / chat / kb）
  models/            数据模型
  utils/             AI 客户端、数据库连接、知识库解析
  .env               数据库与大模型凭据（不入库）
  DongXianyu.sql     数据库导出文件
```

## 安装与启动

```bash
# 1. 安装依赖
cd backend
cnpm i             # 或 npm i

# 2. 配置 backend/.env（见下方"配置项"）

# 3. 初始化数据库（首次运行）
#    方法 A：导入导出文件
mysql -uroot -proot < backend/DongXianyu.sql
#    方法 B：按 backend/Dongqy_database.md 中记录的 SQL 逐条执行

# 4. 启动服务
node server.js     # 或在项目根目录运行 start-backend.bat
```

浏览器访问：http://localhost:8728

测试账号：`dongqiuyuan` / `123456`（后台入口 admin.html）

## 配置项（backend/.env）

| 变量名 | 说明 |
| --- | --- |
| `DB_USER` / `DB_PASSWORD` / `DB_HOST` / `DB_NAME` | MySQL 连接信息 |
| `LLM_API_KEY` | 大模型 API Key（仅后端可见） |
| `LLM_BASE_URL` | 大模型 OpenAI 兼容地址 |
| `LLM_MODEL` | 模型名称 |

## 功能清单

### 前台（8 页）
- 首页：Canvas 粒子背景 + 页面导航
- 商品列表：轮播图（自动播放+指示点）、分类 tab、卡片网格、分页
- 商品详情：URL 传参（`detail.html?id=1`）、浏览量 +1、相关推荐
- 搜索：关键词检索、结果分页
- 登录/注册：表单校验（用户名/密码/手机号正则）、token 登录态保持
- 个人中心：用户信息、发布商品数

### 后台（admin.html）
- 仪表盘：ECharts 饼图（各分类商品数）+ 柱状图（近 7 天新增），数据来自 `/api/admin/stat/overview`
- 商品管理：列表、搜索、分页、新增、编辑、删除
- 分类管理：列表、新增、删除
- 用户管理：列表、搜索、分页、删除
- 鉴权：所有 `/api/admin/*` 接口校验 token，未登录返回 401 并跳转登录页

### AI 能力
- 在线客服（chat.html）：多轮对话、会话持久化、历史回放
- RAG 知识库（knowledge.html）：文档上传解析、关键词检索、引用来源

### JS 效果（6 个）
1. 轮播图（自动播放 + 指示点）
2. 分类 tab 切换
3. 搜索过滤（列表页 + 顶部搜索框）
4. 滚动监听（返回顶部按钮）
5. 表单校验（登录/注册）
6. 本地存储（token 保持登录态）

### 动画（3 处）
1. Canvas 粒子背景（首页）
2. 卡片 hover 上浮（transition）
3. 轮播文字淡入（animation）

## 接口一览

| 接口路径 | 方法 | 说明 |
| --- | --- | --- |
| `/api/goods/list` | GET | 商品列表（分页、分类筛选） |
| `/api/goods/detail` | GET | 商品详情（URL 传参 id） |
| `/api/goods/search` | GET | 关键词搜索 |
| `/api/category/list` | GET | 分类列表 |
| `/api/user/register` | POST | 注册 |
| `/api/user/login` | POST | 登录（返回 token） |
| `/api/user/profile` | GET | 个人中心（需 token） |
| `/api/admin/goods/list` | GET | 后台商品列表（需 token） |
| `/api/admin/goods/add` | POST | 新增商品（需 token） |
| `/api/admin/goods/update` | PUT | 编辑商品（需 token） |
| `/api/admin/goods/delete` | DELETE | 删除商品（需 token） |
| `/api/admin/category/*` | GET/POST/DELETE | 分类管理（需 token） |
| `/api/admin/user/list` | GET | 用户列表（需 token） |
| `/api/admin/user/delete` | DELETE | 删除用户（需 token） |
| `/api/admin/stat/overview` | GET | 仪表盘统计（需 token） |
| `/api/ai/chat` | POST | AI 多轮对话 |
| `/api/kb/*` | POST/GET/DELETE | RAG 知识库 |

完整请求参数与响应示例见 [backend/Dongqy_interface.md](backend/Dongqy_interface.md)，建表与测试数据 SQL 见 [backend/Dongqy_database.md](backend/Dongqy_database.md)。

## 数据库（DongXianyu）

| 表名 | 说明 | 测试数据 |
| --- | --- | --- |
| `DongCategory` | 商品分类 | 8 条 |
| `DongUser` | 用户（密码 MD5） | 8 条 |
| `DongGoods` | 商品 | 15 条 |
| `DongSession` | AI 会话 | 8 条 |
| `DongMessage` | AI 消息 | 24 条 |
| `DongKnowledgeDoc` | 知识库文档 | 10 条 |

## 相关记录文件

- `Dongqy_prompt.md`：开发提示词记录（15+ 条）
- `backend/Dongqy_interface.md`：接口变更记录
- `backend/Dongqy_database.md`：数据库变更记录
- `backend/DongXianyu.sql`：数据库导出文件
