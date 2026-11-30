# 姓名：董琦媛 | 学号：24001010728 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash

## 数据库记录

> 按执行顺序追加建表、改表与 INSERT 语句，保证仅凭本文件即可重建数据库。

（暂无建表记录）

## 知识库存储说明（2026-11-23）

知识库未使用数据库表，采用本地文件持久化：

- 原始文件：`backend/uploads/knowledge/`（不入库，已加入 .gitignore）
- 索引与文本分块：`backend/data/DongKnowledgeIndex.json`（运行期生成，已加入 .gitignore）
- 示例知识库源文件：`backend/seed/闲鱼平台交易规则.docx`、`backend/seed/闲鱼售后与退换货政策.docx`（入库保留，首次启动自动导入）

同一份示例文件重建方式：删除 `backend/data/DongKnowledgeIndex.json` 后重启服务，或在知识库页面重新上传 `backend/seed/` 下文件。

## 2026-11-23 数据层（MySQL 8.0）：会话表、消息表、知识库文档表

> 执行环境：MySQL 8.0.30，字符集 utf8mb4。以下语句按记录顺序执行，即可在新机器上完整重建本项目的数据库（含测试数据）。
> 服务启动时 `backend/utils/DongDb.js` 也会执行 `CREATE TABLE IF NOT EXISTS` 做结构兜底，但测试数据以本文件为准。

```sql
-- 1. 建库
CREATE DATABASE IF NOT EXISTS DongXianyu DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE DongXianyu;

-- 2. 会话表
CREATE TABLE IF NOT EXISTS DongSession (
  DongId VARCHAR(32) NOT NULL COMMENT '会话ID',
  DongTitle VARCHAR(100) NOT NULL DEFAULT '新的对话' COMMENT '会话标题',
  DongStatus VARCHAR(16) NOT NULL DEFAULT 'active' COMMENT '会话状态：active/closed',
  DongMessageCount INT NOT NULL DEFAULT 0 COMMENT '消息条数',
  DongSummary TEXT NULL COMMENT '早期对话压缩摘要',
  DongCreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  DongUpdatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '最后更新时间',
  PRIMARY KEY (DongId),
  KEY DongIdxSessionUpdated (DongUpdatedAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='AI 客服会话表';

-- 3. 消息表
CREATE TABLE IF NOT EXISTS DongMessage (
  DongId VARCHAR(32) NOT NULL COMMENT '消息ID',
  DongSessionId VARCHAR(32) NOT NULL COMMENT '所属会话ID',
  DongRole VARCHAR(16) NOT NULL COMMENT '角色：user/assistant',
  DongContent TEXT NOT NULL COMMENT '消息内容',
  DongCreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '发送时间',
  PRIMARY KEY (DongId),
  KEY DongIdxMessageSession (DongSessionId, DongCreatedAt),
  CONSTRAINT DongFkMessageSession FOREIGN KEY (DongSessionId) REFERENCES DongSession (DongId) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='AI 客服消息表';

-- 4. 知识库文档表
CREATE TABLE IF NOT EXISTS DongKnowledgeDoc (
  DongId VARCHAR(32) NOT NULL COMMENT '文档ID',
  DongName VARCHAR(255) NOT NULL COMMENT '文件名',
  DongExt VARCHAR(16) NOT NULL COMMENT '扩展名',
  DongSize INT NOT NULL DEFAULT 0 COMMENT '文件大小（字节）',
  DongChunkCount INT NOT NULL DEFAULT 0 COMMENT '文本分块数',
  DongStatus VARCHAR(16) NOT NULL DEFAULT 'ready' COMMENT '解析状态：ready/parsing/failed',
  DongUploadedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '上传时间',
  PRIMARY KEY (DongId),
  KEY DongIdxDocUploaded (DongUploadedAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='知识库文档表';

-- 5. 时间字段改为毫秒精度，保证同一秒内多条消息的先后顺序
ALTER TABLE DongMessage MODIFY DongCreatedAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);
ALTER TABLE DongSession
  MODIFY DongCreatedAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  MODIFY DongUpdatedAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3);

-- 6. 会话表测试数据（8 条）
INSERT INTO DongSession (DongId, DongTitle, DongStatus, DongMessageCount, DongSummary, DongCreatedAt, DongUpdatedAt) VALUES
('DongSeedSession_001', '商品详情页能上传几张图片', 'active', 4, NULL, '2026-11-15 09:20:00', '2026-11-15 09:26:00'),
('DongSeedSession_002', '买家拍下不付款怎么办', 'active', 4, NULL, '2026-11-16 10:05:00', '2026-11-16 10:12:00'),
('DongSeedSession_003', '退款多久能到账', 'active', 4, NULL, '2026-11-17 14:30:00', '2026-11-17 14:36:00'),
('DongSeedSession_004', '如何设置包邮', 'active', 4, NULL, '2026-11-18 19:02:00', '2026-11-18 19:08:00'),
('DongSeedSession_005', '闲鱼验货宝是什么', 'closed', 2, NULL, '2026-11-19 11:15:00', '2026-11-19 11:18:00'),
('DongSeedSession_006', '账号被封如何申诉', 'closed', 2, NULL, '2026-11-20 16:40:00', '2026-11-20 16:44:00'),
('DongSeedSession_007', '发布闲置审核不通过', 'active', 2, NULL, '2026-11-21 08:55:00', '2026-11-21 08:58:00'),
('DongSeedSession_008', '同城自提如何保障安全', 'active', 2, NULL, '2026-11-22 20:10:00', '2026-11-22 20:13:00');

-- 7. 消息表测试数据（24 条）
INSERT INTO DongMessage (DongId, DongSessionId, DongRole, DongContent, DongCreatedAt) VALUES
('DongSeedMsg_001', 'DongSeedSession_001', 'user', '发布商品时最多能上传几张图片？', '2026-11-15 09:20:00'),
('DongSeedMsg_002', 'DongSeedSession_001', 'assistant', '单个商品最多可上传 9 张图片，建议按「整体外观、细节、瑕疵、配件、包装」的顺序上传，并在描述中标注成色，能明显提升成交率。', '2026-11-15 09:20:30'),
('DongSeedMsg_003', 'DongSeedSession_001', 'user', '可以上传视频吗？', '2026-11-15 09:25:00'),
('DongSeedMsg_004', 'DongSeedSession_001', 'assistant', '可以。二手商品支持上传短视频展示外观和功能，视频建议控制在 30 秒内，画面清晰、光线充足，便于买家判断商品状态。', '2026-11-15 09:26:00'),
('DongSeedMsg_005', 'DongSeedSession_002', 'user', '买家拍下商品后一直不付款，我该怎么办？', '2026-11-16 10:05:00'),
('DongSeedMsg_006', 'DongSeedSession_002', 'assistant', '买家拍下后通常有付款时限，超时未付款系统会自动关闭订单。您也可以主动提醒买家，若对方明确表示不要了，可协商关闭交易，避免占用库存。', '2026-11-16 10:06:00'),
('DongSeedMsg_007', 'DongSeedSession_002', 'user', '关闭交易会影响我的信用吗？', '2026-11-16 10:11:00'),
('DongSeedMsg_008', 'DongSeedSession_002', 'assistant', '正常协商关闭不会影响信用分。频繁因缺货或临时变价关闭交易可能被判定为违约，建议在发布时如实填写库存与价格。', '2026-11-16 10:12:00'),
('DongSeedMsg_009', 'DongSeedSession_003', 'user', '买家申请退款后，钱多久能退到账？', '2026-11-17 14:30:00'),
('DongSeedMsg_010', 'DongSeedSession_003', 'assistant', '卖家同意退款后，款项按原支付渠道退回，通常 1 到 3 个工作日到账，具体以支付平台处理时间为准。若超时未到账，可在订单详情中查看退款进度。', '2026-11-17 14:31:00'),
('DongSeedMsg_011', 'DongSeedSession_003', 'user', '如果卖家拒绝退款呢？', '2026-11-17 14:35:00'),
('DongSeedMsg_012', 'DongSeedSession_003', 'assistant', '卖家拒绝后买家可申请平台介入，需在页面提交聊天记录、商品照片等凭证，平台会在核实后给出处理结果。', '2026-11-17 14:36:00'),
('DongSeedMsg_013', 'DongSeedSession_004', 'user', '怎么把商品设置成包邮？', '2026-11-18 19:02:00'),
('DongSeedMsg_014', 'DongSeedSession_004', 'assistant', '在发布或编辑页面的运费选项中勾选「包邮」即可，包邮商品在搜索列表中更醒目。建议先核算快递成本，避免亏本。', '2026-11-18 19:03:00'),
('DongSeedMsg_015', 'DongSeedSession_004', 'user', '可以只对部分地区包邮吗？', '2026-11-18 19:07:00'),
('DongSeedMsg_016', 'DongSeedSession_004', 'assistant', '当前运费模板支持按地区设置，可在「运费设置」中选择指定地区包邮，其余地区按实际运费收取。', '2026-11-18 19:08:00'),
('DongSeedMsg_017', 'DongSeedSession_005', 'user', '闲鱼验货宝是什么服务？', '2026-11-19 11:15:00'),
('DongSeedMsg_018', 'DongSeedSession_005', 'assistant', '验货宝是平台提供的第三方验货服务，买家下单后商品先寄至验货中心，由专业人员检测真伪与成色并出具报告，确认无误后再发给买家，适合数码、潮玩等高价值商品。', '2026-11-19 11:18:00'),
('DongSeedMsg_019', 'DongSeedSession_006', 'user', '账号被限制登录了怎么申诉？', '2026-11-20 16:40:00'),
('DongSeedMsg_020', 'DongSeedSession_006', 'assistant', '请在登录页面点击「申诉」入口，按提示提交身份证明、账号使用说明等材料，平台会在 1 到 3 个工作日内反馈结果。期间请勿重复提交，以免延长审核时间。', '2026-11-20 16:44:00'),
('DongSeedMsg_021', 'DongSeedSession_007', 'user', '发布闲置一直审核不通过是什么原因？', '2026-11-21 08:55:00'),
('DongSeedMsg_022', 'DongSeedSession_007', 'assistant', '常见原因包括图片含水印或联系方式、描述中出现外部平台名称、商品属于禁售品类。建议删除违规内容后重新提交，仍不通过可查看系统给出的具体驳回理由。', '2026-11-21 08:58:00'),
('DongSeedMsg_023', 'DongSeedSession_008', 'user', '同城自提怎么保障安全？', '2026-11-22 20:10:00'),
('DongSeedMsg_024', 'DongSeedSession_008', 'assistant', '建议选择商场、地铁站等公共场所当面交易，当面验货后再确认收货；不要提前脱离平台转账，也不要向对方透露验证码等敏感信息。', '2026-11-22 20:13:00');

-- 8. 知识库文档表测试数据（8 条）
INSERT INTO DongKnowledgeDoc (DongId, DongName, DongExt, DongSize, DongChunkCount, DongStatus, DongUploadedAt) VALUES
('DongSeedDoc_001', '闲鱼平台交易规则.docx', '.docx', 24576, 3, 'ready', '2026-11-23 09:10:00'),
('DongSeedDoc_002', '闲鱼售后与退换货政策.docx', '.docx', 23552, 3, 'ready', '2026-11-23 09:12:00'),
('DongSeedDoc_003', '闲鱼社区发布规范.pdf', '.pdf', 512000, 5, 'ready', '2026-11-23 09:15:00'),
('DongSeedDoc_004', '闲鱼验货宝服务说明.docx', '.docx', 18432, 2, 'ready', '2026-11-23 09:18:00'),
('DongSeedDoc_005', '闲鱼物流与运费规则.docx', '.docx', 20480, 3, 'ready', '2026-11-23 09:20:00'),
('DongSeedDoc_006', '闲鱼纠纷处理流程.txt', '.txt', 8192, 2, 'ready', '2026-11-23 09:22:00'),
('DongSeedDoc_007', '闲鱼账号安全指引.docx', '.docx', 16384, 2, 'ready', '2026-11-23 09:25:00'),
('DongSeedDoc_008', '闲鱼信用与评价体系说明.md', '.md', 6144, 1, 'ready', '2026-11-23 09:28:00');
```

### 落库规则说明

- 会话：用户首次发送消息时由后端创建（`DongSession`），标题取首条用户消息前 20 字。
- 消息：每轮只保存最新一条用户消息与 AI 回复；与库中最后一条完全相同的消息会跳过，避免前端重发历史造成重复。
- 知识库文档：上传成功、删除、以及服务启动时都会同步 `DongKnowledgeDoc`；文本分块仍保存在 `backend/data/DongKnowledgeIndex.json`，两者以 `DongId` 关联。
- 删除会话时，`DongMessage` 通过外键 `ON DELETE CASCADE` 自动清理。

-- ============================================================
-- 三级项目：商品分类表 / 用户表 / 商品表（2026-11-30）
-- ============================================================

-- 7. 商品分类表
CREATE TABLE IF NOT EXISTS DongCategory (
  DongId INT NOT NULL AUTO_INCREMENT COMMENT '分类ID',
  DongName VARCHAR(50) NOT NULL COMMENT '分类名称',
  DongIcon VARCHAR(100) NULL COMMENT '图标',
  DongSort INT NOT NULL DEFAULT 0 COMMENT '排序',
  DongCreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (DongId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='商品分类表';

INSERT INTO DongCategory (DongName, DongIcon, DongSort) VALUES
('手机数码','icon-phone',1),
('电脑办公','icon-laptop',2),
('服装鞋包','icon-shoe',3),
('家居家电','icon-home',4),
('图书文具','icon-book',5),
('运动户外','icon-sport',6),
('美妆护肤','icon-makeup',7),
('母婴玩具','icon-baby',8);

-- 8. 用户表（密码以 MD5 哈希存储）
CREATE TABLE IF NOT EXISTS DongUser (
  DongId INT NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  DongUsername VARCHAR(32) NOT NULL COMMENT '用户名',
  DongPasswordHash VARCHAR(64) NOT NULL COMMENT '密码哈希',
  DongNickname VARCHAR(32) NOT NULL DEFAULT '新用户' COMMENT '昵称',
  DongPhone VARCHAR(20) NULL COMMENT '手机号',
  DongAvatar VARCHAR(255) NULL COMMENT '头像',
  DongCreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  PRIMARY KEY (DongId),
  UNIQUE KEY DongUkUsername (DongUsername)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='用户表';

INSERT INTO DongUser (DongUsername, DongPasswordHash, DongNickname, DongPhone) VALUES
('dongqiuyuan','e10adc3949ba59abbe56e057f20f883e','董琦媛','13800000001'),
('zhangwei','e10adc3949ba59abbe56e057f20f883e','张伟','13800000002'),
('liuyang','e10adc3949ba59abbe56e057f20f883e','刘洋','13800000003'),
('wangfang','e10adc3949ba59abbe56e057f20f883e','王芳','13800000004'),
('chenjing','e10adc3949ba59abbe56e057f20f883e','陈静','13800000005'),
('liming','e10adc3949ba59abbe56e057f20f883e','李明','13800000006'),
('zhaolei','e10adc3949ba59abbe56e057f20f883e','赵磊','13800000007'),
('sunna','e10adc3949ba59abbe56e057f20f883e','孙娜','13800000008');

-- 9. 商品表
CREATE TABLE IF NOT EXISTS DongGoods (
  DongId INT NOT NULL AUTO_INCREMENT COMMENT '商品ID',
  DongTitle VARCHAR(100) NOT NULL COMMENT '标题',
  DongCategoryId INT NOT NULL COMMENT '分类ID',
  DongPrice DECIMAL(10,2) NOT NULL DEFAULT 0 COMMENT '价格',
  DongOriginPrice DECIMAL(10,2) NULL COMMENT '原价',
  DongCondition VARCHAR(20) NOT NULL DEFAULT '全新' COMMENT '成色',
  DongDescription TEXT NULL COMMENT '描述',
  DongImage VARCHAR(255) NULL COMMENT '主图',
  DongSeller VARCHAR(32) NOT NULL DEFAULT '匿名卖家' COMMENT '卖家',
  DongLocation VARCHAR(50) NULL COMMENT '所在地',
  DongViewCount INT NOT NULL DEFAULT 0 COMMENT '浏览量',
  DongCreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '发布时间',
  PRIMARY KEY (DongId),
  KEY DongIdxGoodsCategory (DongCategoryId),
  KEY DongIdxGoodsCreated (DongCreatedAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='商品表';

INSERT INTO DongGoods (DongTitle, DongCategoryId, DongPrice, DongOriginPrice, DongCondition, DongDescription, DongImage, DongSeller, DongLocation, DongViewCount, DongCreatedAt) VALUES
('Apple iPhone 13 128G 粉色 电池健康92%',1,2899.00,4999.00,'95新','自用一年半，无磕碰无维修，配件齐全，带原装充电器','images/goods-phone.jpg','dongqiuyuan','大连',156,NOW() - INTERVAL 7 DAY),
('华为 MatePad 11 平板电脑 6+128G',1,1599.00,2299.00,'99新','仅拆开试用，屏幕贴膜，带原装笔，发票齐全','images/goods-pad.jpg','zhangwei','沈阳',203,NOW() - INTERVAL 6 DAY),
('小米手环8 NFC版 石墨黑',1,189.00,249.00,'9成新','表带略有使用痕迹，功能正常，续航一周','images/goods-band.jpg','liuyang','北京',89,NOW() - INTERVAL 5 DAY),
('MacBook Air M2 13寸 8+256 午夜色',2,6899.00,9499.00,'95新','办公用机，循环次数120次，无划痕，带保护壳','images/goods-mac.jpg','wangfang','上海',312,NOW() - INTERVAL 5 DAY),
('罗技 MX Master 3S 无线鼠标',2,499.00,799.00,'99新','仅试用一周，包装齐全，适合办公设计','images/goods-mouse.jpg','chenjing','广州',67,NOW() - INTERVAL 4 DAY),
('海尔变频空调 1.5匹 一级能效',4,1899.00,3299.00,'9成新','搬家急出，使用两年，制冷强劲，包安装','images/goods-ac.jpg','liming','深圳',178,NOW() - INTERVAL 4 DAY),
('小米空气净化器4 Pro',4,699.00,1499.00,'95新','滤芯剩余70%，净化效果好，适合新装修','images/goods-purifier.jpg','zhaolei','杭州',94,NOW() - INTERVAL 3 DAY),
('英汉大词典 第3版 商务印书馆',5,35.00,98.00,'8成新','大学教材，无笔记划线，保存良好','images/goods-book.jpg','sunna','成都',45,NOW() - INTERVAL 3 DAY),
('耐克 Air Force 1 白色 42码',3,399.00,799.00,'9成新','只穿过两次，鞋盒齐全，支持验货','images/goods-shoe.jpg','dongqiuyuan','大连',288,NOW() - INTERVAL 2 DAY),
('优衣库轻薄羽绒服 M码',3,149.00,299.00,'95新','去年冬天买的，只穿过几次，洗涤干净','images/goods-jacket.jpg','zhangwei','沈阳',76,NOW() - INTERVAL 2 DAY),
('迪卡侬登山包 40L 大容量',6,199.00,399.00,'9成新','周末徒步用过三次，无破损，防水面料','images/goods-backpack.jpg','liuyang','北京',123,NOW() - INTERVAL 1 DAY),
('雅诗兰黛小棕瓶 50ml 全新未拆',7,459.00,760.00,'全新','专柜赠品，本人不用，支持验货','images/goods-serum.jpg','wangfang','上海',198,NOW() - INTERVAL 1 DAY),
('乐高城市系列 消防局 60110',8,299.00,499.00,'9成新','孩子拼过一次，零件齐全带说明书','images/goods-lego.jpg','chenjing','广州',56,NOW() - INTERVAL 1 DAY),
('单反相机包 双肩防水',6,89.00,199.00,'9成新','换大相机包了，这个闲置，适合入门单反','images/goods-camerabag.jpg','liming','深圳',34,NOW() - INTERVAL 0 DAY),
('Kindle Paperwhite 5 32G',5,899.00,1299.00,'95新','读书多的朋友看过来，已退广告，带保护套','images/goods-kindle.jpg','zhaolei','杭州',167,NOW() - INTERVAL 0 DAY);
