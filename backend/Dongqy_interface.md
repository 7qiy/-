# 姓名：董琦媛 | 学号：24001010728 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash

## 接口记录

| 接口路径 | HTTP 方法 | 请求参数（含示例） | 响应格式（含 JSON 示例） | 修改时间 |
| --- | --- | --- | --- | --- |
| /api/health | GET | 无参数 | `{ "code": 0, "msg": "服务运行正常", "data": { "service": "DongXianyu", "port": 8728, "time": "2026-11-19T05:50:00.000Z" } }` | 2026-11-19 13:50 |
| /api/chat | POST | `{ "messages": [ { "role": "user", "content": "你好，请介绍一下你自己" } ] }` | 成功：`{ "code": 0, "msg": "请求成功", "data": { "reply": "你好，我是……", "model": "deepseek-ai/DeepSeek-V4-Flash" } }`；失败：`{ "code": 500, "msg": "AI 服务请求失败：...", "data": null }` | 2026-11-23 10:30 |
| /api/chat（上游切换为七牛云） | POST | 同上，`messages` 为多轮对话数组 | 成功：`{ "code": 0, "msg": "请求成功", "data": { "reply": "你好！👋……", "model": "qiniu/conatus-free" } }`；后端控制台同时输出发送给大模型的完整 JSON 与收到的完整 JSON | 2026-11-23 13:45 |
| /api/chat（角色改为在线客服） | POST | 同上 | 系统提示词改为闲鱼在线客服人设；免费模型限流时返回 `{ "code": 429, "msg": "当前免费模型请求过于频繁，请稍后再试", "data": null }` | 2026-11-23 14:10 |
| /api/kb/upload | POST | `multipart/form-data`，字段名 `file`，示例：`curl -F "file=@闲鱼平台交易规则.docx" http://localhost:8728/api/kb/upload`；支持 doc/docx/pptx/pdf/txt/md，≤20MB | `{ "code": 0, "msg": "上传成功", "data": { "DongId": "DongKb_1795414018465_ffa895", "DongName": "闲鱼平台交易规则.docx", "DongExt": ".docx", "DongChunkCount": 2 } }`；失败：`{ "code": 500, "msg": "文件解析失败：暂不支持旧版 .ppt，请另存为 .pptx 后上传", "data": null }` | 2026-11-23 14:20 |
| /api/kb/list | GET | 无参数 | `{ "code": 0, "msg": "获取成功", "data": { "DongFiles": [ { "DongId": "DongKb_...", "DongName": "闲鱼平台交易规则.docx", "DongExt": ".docx", "DongSize": 1702, "DongUploadedAt": "2026-11-23T06:20:00.000Z", "DongChunkCount": 2 } ] } }` | 2026-11-23 14:20 |
| /api/kb/:id | DELETE | 路径参数 `id`，示例：`/api/kb/DongKb_1795414018465_ffa895` | `{ "code": 0, "msg": "删除成功", "data": null }`；不存在：`{ "code": 404, "msg": "文件不存在", "data": null }` | 2026-11-23 14:20 |
| /api/kb/ask | POST | `{ "question": "卖家一直不发货怎么办？", "history": [ { "role": "user", "content": "上一轮问题" } ] }` | `{ "code": 0, "msg": "请求成功", "data": { "reply": "您好，关于卖家一直不发货的问题……", "model": "qiniu/conatus-free", "DongSources": [ { "DongFileName": "闲鱼平台交易规则.docx", "DongChunkIndex": 0, "DongScore": 2, "DongSnippet": "闲鱼二手交易平台交易规则……" } ] } }`；后端控制台输出发送给大模型的完整 JSON 与收到的完整 JSON | 2026-11-23 14:20 |
| /api/ai/chat（实验指导书约定路径，兼容 /api/chat） | POST | `{ "messages": [ { "role": "user", "content": "发布闲置需要准备什么？" } ] }`，`messages` 最多保留最近 20 条 | 成功：`{ "code": 0, "msg": "请求成功", "data": { "reply": "发布闲置需要……", "model": "qiniu/conatus-free", "DongRequestMessages": [ { "role": "system", "content": "你是闲鱼……" }, { "role": "user", "content": "发布闲置需要准备什么？" } ] } }`；失败：`{ "code": 400, "msg": "messages 不能为空", "data": null }` / `{ "code": 429, "msg": "当前免费模型请求过于频繁，请稍后再试", "data": null }`；大模型配置改由 `LLM_API_KEY`、`LLM_BASE_URL`、`LLM_MODEL` 读取（兼容 `QINIU_*`） | 2026-11-23 15:30 |
| /api/ai/chat（增加会话落库） | POST | `{ "DongSessionId": "DongS_1795416811079_7fac01", "messages": [ { "role": "user", "content": "退款一般多久到账？" } ] }`；`DongSessionId` 可省略，省略时自动创建会话 | 成功：`{ "code": 0, "msg": "请求成功", "data": { "reply": "退款到账时间要看具体情况……", "model": "qiniu/conatus-free", "DongSessionId": "DongS_1795416811079_7fac01", "DongSessionTitle": "退款一般多久到账？", "DongMessageCount": 2, "DongRequestMessages": [ ... ] } }`；AI 失败时 `data` 仍返回 `{ "DongSessionId": "DongS_..." }` 便于同会话重试 | 2026-11-23 15:30 |
| /api/ai/chat/sessions | GET | 无参数 | `{ "code": 0, "msg": "获取成功", "data": { "DongSessions": [ { "DongId": "DongSeedSession_008", "DongTitle": "同城自提如何保障安全", "DongStatus": "active", "DongMessageCount": 2, "DongCreatedAt": "2026-11-22 20:10:00", "DongUpdatedAt": "2026-11-22 20:13:00" } ] } }` | 2026-11-23 15:30 |
| /api/ai/chat/sessions/:DongSessionId/messages | GET | 路径参数 `DongSessionId`，示例：`/api/ai/chat/sessions/DongS_1795416811079_7fac01/messages` | `{ "code": 0, "msg": "获取成功", "data": { "DongSession": { "DongId": "DongS_...", "DongTitle": "退款到账问题（已改名）", "DongMessageCount": 3 }, "DongMessages": [ { "DongId": "DongM_...", "DongSessionId": "DongS_...", "DongRole": "user", "DongContent": "退款一般多久到账？", "DongCreatedAt": "2026-11-23 14:53:31.084" } ] } }`；不存在：`{ "code": 404, "msg": "会话不存在", "data": null }` | 2026-11-23 15:30 |
| /api/ai/chat/sessions/:DongSessionId | PATCH | `{ "title": "退款到账问题（已改名）" }` | `{ "code": 0, "msg": "重命名成功", "data": { "DongSession": { "DongId": "DongS_...", "DongTitle": "退款到账问题（已改名）" } } }`；`title` 为空：`{ "code": 400, "msg": "title 不能为空", "data": null }` | 2026-11-23 15:30 |
| /api/ai/chat/sessions/:DongSessionId | DELETE | 路径参数 `DongSessionId` | `{ "code": 0, "msg": "删除成功", "data": null }`，消息表按外键级联删除；不存在：`{ "code": 404, "msg": "会话不存在", "data": null }` | 2026-11-23 15:30 |

## 三级项目接口（2026-11-30）

| 接口路径 | HTTP 方法 | 请求参数（含示例） | 响应格式（含 JSON 示例） | 修改时间 |
| --- | --- | --- | --- | --- |
| /api/goods/list | GET | `?page=1&size=8&categoryId=1` | `{ "code": 0, "msg": "获取成功", "data": { "DongTotal": 15, "DongPage": 1, "DongSize": 8, "DongList": [ { "DongId": 1, "DongTitle": "Apple iPhone 13 128G…", "DongCategoryName": "手机数码" } ] } }` | 2026-11-30 |
| /api/goods/detail | GET | `?id=1`（URL 传参） | `{ "code": 0, "msg": "获取成功", "data": { "DongGoods": { "DongId": 1, "DongTitle": "…", "DongViewCount": 157 }, "DongRelated": [ { "DongId": 2, "DongTitle": "…" } ] } }` | 2026-11-30 |
| /api/goods/search | GET | `?kw=iPhone&page=1` | `{ "code": 0, "msg": "获取成功", "data": { "DongTotal": 1, "DongList": [ { "DongId": 1, "DongTitle": "Apple iPhone 13…" } ] } }` | 2026-11-30 |
| /api/category/list | GET | 无参数 | `{ "code": 0, "msg": "获取成功", "data": { "DongList": [ { "DongId": 1, "DongName": "手机数码", "DongGoodsCount": 3 } ] } }` | 2026-11-30 |
| /api/user/register | POST | `{ "DongUsername": "testuser", "DongPassword": "123456", "DongNickname": "测试" }` | `{ "code": 0, "msg": "注册成功，请登录", "data": { "DongUser": { "DongId": 9, "DongUsername": "testuser" } } }`；用户名重复返回 `{ "code": 409, "msg": "用户名已被注册", "data": null }` | 2026-11-30 |
| /api/user/login | POST | `{ "DongUsername": "dongqiuyuan", "DongPassword": "123456" }` | `{ "code": 0, "msg": "登录成功", "data": { "DongToken": "tok_xxx", "DongUser": { "DongId": 1, "DongNickname": "董琦媛" } } }`；密码错误返回 `{ "code": 401, "msg": "密码错误" }` | 2026-11-30 |
| /api/user/profile | GET | 请求头 `Authorization: Bearer tok_xxx` | `{ "code": 0, "msg": "获取成功", "data": { "DongUser": { "DongUsername": "dongqiuyuan" }, "DongGoodsCount": 2 } }`；未登录返回 `{ "code": 401, "msg": "未登录，请先登录" }` | 2026-11-30 |
| /api/admin/goods/list | GET | `?page=1&size=6&kw=手机`（需 token） | `{ "code": 0, "msg": "获取成功", "data": { "DongTotal": 15, "DongList": [ … ] } }` | 2026-11-30 |
| /api/admin/goods/add | POST | `{ "DongTitle": "测试商品", "DongCategoryId": 1, "DongPrice": 99 }`（需 token） | `{ "code": 0, "msg": "新增成功", "data": null }` | 2026-11-30 |
| /api/admin/goods/update | PUT | `{ "DongId": 1, "DongTitle": "新标题", "DongPrice": 2999 }`（需 token） | `{ "code": 0, "msg": "修改成功", "data": null }` | 2026-11-30 |
| /api/admin/goods/delete | DELETE | `?id=1`（需 token） | `{ "code": 0, "msg": "删除成功", "data": null }` | 2026-11-30 |
| /api/admin/category/list | GET | 无（需 token） | `{ "code": 0, "msg": "获取成功", "data": { "DongList": [ … ] } }` | 2026-11-30 |
| /api/admin/category/add | POST | `{ "DongName": "数码配件", "DongSort": 9 }`（需 token） | `{ "code": 0, "msg": "新增成功", "data": null }` | 2026-11-30 |
| /api/admin/category/delete | DELETE | `?id=9`（需 token） | `{ "code": 0, "msg": "删除成功", "data": null }` | 2026-11-30 |
| /api/admin/user/list | GET | `?page=1&size=6&kw=张`（需 token） | `{ "code": 0, "msg": "获取成功", "data": { "DongTotal": 9, "DongList": [ … ] } }` | 2026-11-30 |
| /api/admin/user/delete | DELETE | `?id=9`（需 token） | `{ "code": 0, "msg": "删除成功", "data": null }` | 2026-11-30 |
| /api/admin/stat/overview | GET | 无（需 token） | `{ "code": 0, "msg": "获取成功", "data": { "DongGoodsTotal": 15, "DongUserTotal": 9, "DongCategoryTotal": 8, "DongCategoryStats": [ { "DongName": "手机数码", "DongCount": 3 } ], "DongDailyStats": [ { "DongDate": "2026-11-24", "DongCount": 1 } ] } }` | 2026-11-30 |
