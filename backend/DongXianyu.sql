-- MySQL dump 10.13  Distrib 8.0.30, for Win64 (x86_64)
--
-- Host: localhost    Database: DongXianyu
-- ------------------------------------------------------
-- Server version	8.0.30

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `dongcategory`
--

DROP TABLE IF EXISTS `dongcategory`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dongcategory` (
  `DongId` int NOT NULL AUTO_INCREMENT COMMENT '分类ID',
  `DongName` varchar(50) COLLATE utf8mb4_general_ci NOT NULL COMMENT '分类名称',
  `DongIcon` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '图标',
  `DongSort` int NOT NULL DEFAULT '0' COMMENT '排序',
  `DongCreatedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`DongId`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='商品分类表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dongcategory`
--

LOCK TABLES `dongcategory` WRITE;
/*!40000 ALTER TABLE `dongcategory` DISABLE KEYS */;
INSERT INTO `dongcategory` VALUES (1,'手机数码','icon-phone',1,'2026-11-30 13:55:23'),(2,'电脑办公','icon-laptop',2,'2026-11-30 13:55:23'),(3,'服装鞋包','icon-shoe',3,'2026-11-30 13:55:23'),(4,'家居家电','icon-home',4,'2026-11-30 13:55:23'),(5,'图书文具','icon-book',5,'2026-11-30 13:55:23'),(6,'运动户外','icon-sport',6,'2026-11-30 13:55:23'),(7,'美妆护肤','icon-makeup',7,'2026-11-30 13:55:23'),(8,'母婴玩具','icon-baby',8,'2026-11-30 13:55:23');
/*!40000 ALTER TABLE `dongcategory` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `donggoods`
--

DROP TABLE IF EXISTS `donggoods`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `donggoods` (
  `DongId` int NOT NULL AUTO_INCREMENT COMMENT '商品ID',
  `DongTitle` varchar(100) COLLATE utf8mb4_general_ci NOT NULL COMMENT '标题',
  `DongCategoryId` int NOT NULL COMMENT '分类ID',
  `DongPrice` decimal(10,2) NOT NULL DEFAULT '0.00' COMMENT '价格',
  `DongOriginPrice` decimal(10,2) DEFAULT NULL COMMENT '原价',
  `DongCondition` varchar(20) COLLATE utf8mb4_general_ci NOT NULL DEFAULT '全新' COMMENT '成色',
  `DongDescription` text COLLATE utf8mb4_general_ci COMMENT '描述',
  `DongImage` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '主图',
  `DongSeller` varchar(32) COLLATE utf8mb4_general_ci NOT NULL DEFAULT '匿名卖家' COMMENT '卖家',
  `DongLocation` varchar(50) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '所在地',
  `DongViewCount` int NOT NULL DEFAULT '0' COMMENT '浏览量',
  `DongCreatedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '发布时间',
  PRIMARY KEY (`DongId`),
  KEY `DongIdxGoodsCategory` (`DongCategoryId`),
  KEY `DongIdxGoodsCreated` (`DongCreatedAt`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='商品表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `donggoods`
--

LOCK TABLES `donggoods` WRITE;
/*!40000 ALTER TABLE `donggoods` DISABLE KEYS */;
INSERT INTO `donggoods` VALUES (1,'Apple iPhone 13 128G 粉色 电池健康92%',1,2899.00,4999.00,'95新','自用一年半，无磕碰无维修，配件齐全，带原装充电器','images/goods-phone.jpg','dongqiuyuan','大连',158,'2026-11-23 13:55:23'),(2,'华为 MatePad 11 平板电脑 6+128G',1,1599.00,2299.00,'99新','仅拆开试用，屏幕贴膜，带原装笔，发票齐全','images/goods-pad.jpg','zhangwei','沈阳',203,'2026-11-24 13:55:23'),(3,'小米手环8 NFC版 石墨黑',1,189.00,249.00,'9成新','表带略有使用痕迹，功能正常，续航一周','images/goods-band.jpg','liuyang','北京',89,'2026-11-25 13:55:23'),(4,'MacBook Air M2 13寸 8+256 午夜色',2,6899.00,9499.00,'95新','办公用机，循环次数120次，无划痕，带保护壳','images/goods-mac.jpg','wangfang','上海',312,'2026-11-25 13:55:23'),(5,'罗技 MX Master 3S 无线鼠标',2,499.00,799.00,'99新','仅试用一周，包装齐全，适合办公设计','images/goods-mouse.jpg','chenjing','广州',67,'2026-11-26 13:55:23'),(6,'海尔变频空调 1.5匹 一级能效',4,1899.00,3299.00,'9成新','搬家急出，使用两年，制冷强劲，包安装','images/goods-ac.jpg','liming','深圳',178,'2026-11-26 13:55:23'),(7,'小米空气净化器4 Pro',4,699.00,1499.00,'95新','滤芯剩余70%，净化效果好，适合新装修','images/goods-purifier.jpg','zhaolei','杭州',94,'2026-11-27 13:55:23'),(8,'英汉大词典 第3版 商务印书馆',5,35.00,98.00,'8成新','大学教材，无笔记划线，保存良好','images/goods-book.jpg','sunna','成都',45,'2026-11-27 13:55:23'),(9,'耐克 Air Force 1 白色 42码',3,399.00,799.00,'9成新','只穿过两次，鞋盒齐全，支持验货','images/goods-shoe.jpg','dongqiuyuan','大连',289,'2026-11-28 13:55:23'),(10,'优衣库轻薄羽绒服 M码',3,149.00,299.00,'95新','去年冬天买的，只穿过几次，洗涤干净','images/goods-jacket.jpg','zhangwei','沈阳',76,'2026-11-28 13:55:23'),(11,'迪卡侬登山包 40L 大容量',6,199.00,399.00,'9成新','周末徒步用过三次，无破损，防水面料','images/goods-backpack.jpg','liuyang','北京',123,'2026-11-29 13:55:23'),(12,'雅诗兰黛小棕瓶 50ml 全新未拆',7,459.00,760.00,'全新','专柜赠品，本人不用，支持验货','images/goods-serum.jpg','wangfang','上海',198,'2026-11-29 13:55:23'),(13,'乐高城市系列 消防局 60110',8,299.00,499.00,'9成新','孩子拼过一次，零件齐全带说明书','images/goods-lego.jpg','chenjing','广州',56,'2026-11-29 13:55:23'),(14,'单反相机包 双肩防水',6,89.00,199.00,'9成新','换大相机包了，这个闲置，适合入门单反','images/goods-camerabag.jpg','liming','深圳',34,'2026-11-30 13:55:23'),(15,'Kindle Paperwhite 5 32G',5,899.00,1299.00,'95新','读书多的朋友看过来，已退广告，带保护套','images/goods-kindle.jpg','zhaolei','杭州',168,'2026-11-30 13:55:23');
/*!40000 ALTER TABLE `donggoods` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `dongknowledgedoc`
--

DROP TABLE IF EXISTS `dongknowledgedoc`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dongknowledgedoc` (
  `DongId` varchar(32) COLLATE utf8mb4_general_ci NOT NULL COMMENT '文档ID',
  `DongName` varchar(255) COLLATE utf8mb4_general_ci NOT NULL COMMENT '文件名',
  `DongExt` varchar(16) COLLATE utf8mb4_general_ci NOT NULL COMMENT '扩展名',
  `DongSize` int NOT NULL DEFAULT '0' COMMENT '文件大小（字节）',
  `DongChunkCount` int NOT NULL DEFAULT '0' COMMENT '文本分块数',
  `DongStatus` varchar(16) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'ready' COMMENT '解析状态：ready/parsing/failed',
  `DongUploadedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '上传时间',
  PRIMARY KEY (`DongId`),
  KEY `DongIdxDocUploaded` (`DongUploadedAt`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='知识库文档表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dongknowledgedoc`
--

LOCK TABLES `dongknowledgedoc` WRITE;
/*!40000 ALTER TABLE `dongknowledgedoc` DISABLE KEYS */;
INSERT INTO `dongknowledgedoc` VALUES ('DongSeedDoc_001','闲鱼平台交易规则.docx','.docx',24576,3,'ready','2026-11-23 09:10:00'),('DongSeedDoc_002','闲鱼售后与退换货政策.docx','.docx',23552,3,'ready','2026-11-23 09:12:00'),('DongSeedDoc_003','闲鱼社区发布规范.pdf','.pdf',512000,5,'ready','2026-11-23 09:15:00'),('DongSeedDoc_004','闲鱼验货宝服务说明.docx','.docx',18432,2,'ready','2026-11-23 09:18:00'),('DongSeedDoc_005','闲鱼物流与运费规则.docx','.docx',20480,3,'ready','2026-11-23 09:20:00'),('DongSeedDoc_006','闲鱼纠纷处理流程.txt','.txt',8192,2,'ready','2026-11-23 09:22:00'),('DongSeedDoc_007','闲鱼账号安全指引.docx','.docx',16384,2,'ready','2026-11-23 09:25:00'),('DongSeedDoc_008','闲鱼信用与评价体系说明.md','.md',6144,1,'ready','2026-11-23 09:28:00'),('DongSeed_1795413987748_55ef7b','闲鱼售后与退换货政策.docx','.docx',1769,2,'ready','2026-11-23 14:06:28'),('DongSeed_1795413987782_738497','闲鱼平台交易规则.docx','.docx',1702,2,'ready','2026-11-23 14:06:28');
/*!40000 ALTER TABLE `dongknowledgedoc` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `dongmessage`
--

DROP TABLE IF EXISTS `dongmessage`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dongmessage` (
  `DongId` varchar(32) COLLATE utf8mb4_general_ci NOT NULL COMMENT '消息ID',
  `DongSessionId` varchar(32) COLLATE utf8mb4_general_ci NOT NULL COMMENT '所属会话ID',
  `DongRole` varchar(16) COLLATE utf8mb4_general_ci NOT NULL COMMENT '角色：user/assistant',
  `DongContent` text COLLATE utf8mb4_general_ci NOT NULL COMMENT '消息内容',
  `DongCreatedAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`DongId`),
  KEY `DongIdxMessageSession` (`DongSessionId`,`DongCreatedAt`),
  CONSTRAINT `DongFkMessageSession` FOREIGN KEY (`DongSessionId`) REFERENCES `dongsession` (`DongId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='AI 客服消息表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dongmessage`
--

LOCK TABLES `dongmessage` WRITE;
/*!40000 ALTER TABLE `dongmessage` DISABLE KEYS */;
INSERT INTO `dongmessage` VALUES ('DongM_1795572522914_0195a0','DongS_1795572522893_d4de1c','user','你好，介绍下你自己','2026-11-25 10:08:42.916'),('DongM_1795572788307_b606c2','DongS_1795572788304_2d6ead','user','你好','2026-11-25 10:13:08.308'),('DongM_1795572792508_dbb9f6','DongS_1795572788304_2d6ead','assistant','你好！我是闲鱼客服，很高兴为你服务。请问有什么可以帮你的？','2026-11-25 10:13:12.509'),('DongM_1795572801898_3fd39c','DongS_1795572788304_2d6ead','user','我想卖一个相机','2026-11-25 10:13:21.898'),('DongM_1795572806180_cea677','DongS_1795572806177_3a0fd1','user','如何发布闲置？','2026-11-25 10:13:26.181'),('DongM_1795572806890_c4b212','DongS_1795572788304_2d6ead','assistant','好的，发布闲置相机可以这样操作：在闲鱼首页点击“发布”，选择“卖闲置”，上传相机照片并填写标题、成色、价格和描述，确认后发布即可。建议在描述里写清品牌型号、购买时间、成色状况和配件情况，有助于买家了解。请问还需要了解定价或交易流程方面的建议吗？','2026-11-25 10:13:26.891'),('DongM_1795572838701_bfd079','DongS_1795572788304_2d6ead','user','松下fs50 成色完好 配件齐全','2026-11-25 10:13:58.702'),('DongM_1795572861317_1c74ab','DongS_1795572861313_58f929','user','如何发布闲置商品？','2026-11-25 10:14:21.318'),('DongM_1795572868911_2a18bc','DongS_1795572861313_58f929','assistant','在闲鱼发布闲置商品，可以按以下步骤操作：\n\n1. **打开闲鱼App**，登录账号后点击底部中间的 **“发布”** 按钮。\n2. 选择 **“卖闲置”**，然后上传商品的图片或视频。\n3. 填写商品信息：标题、描述、成色、分类、价格、原价、运费、发货地等。\n4. 设置交易方式，如包邮、自提、按距离计费等。\n5. 确认信息无误后，点击 **“发布”** 即可。\n6. 发布后可在 **“我的”-“我发布的”** 中查看、编辑或下架商品。\n\n小提示：图片清晰、描述真实、价格合理，并选择正确分类，更容易被买家看到。不同App版本的入口可能略有差异，以页面实际显示为准。如发布失败或遇到认证问题，可以联系我为你转接人工客服进一步处理。','2026-11-25 10:14:28.912'),('DongM_1795572895089_131d8c','DongS_1795572895086_7264ee','user','如何发布闲置商品？','2026-11-25 10:14:55.090'),('DongM_1795572901479_27da24','DongS_1795572895086_7264ee','assistant','在闲鱼发布闲置商品，一般可以按以下步骤操作：\n\n1. **打开闲鱼App**，登录账号后，点击底部中间的 **“发布”** 按钮。\n2. 选择 **“发闲置”**。\n3. **上传商品图片或视频**，建议多角度拍摄，实物图更容易卖出。\n4. **填写商品信息**：标题、描述、分类、成色、价格、是否包邮、发货地等。\n5. 如有需要，可设置 **运费、发货方式、支持自提** 等选项。\n6. 确认信息无误后，点击 **“发布”** 即可。\n\n发布时请注意：\n- 商品需为个人闲置，描述要真实，避免夸大。\n- 不要发布平台禁止或限制交易的商品。\n- 价格、运费和发货方式建议提前写清楚，减少后续纠纷。\n\n不同版本的闲鱼页面可能略有差异，请以App实际显示为准。如果你在发布时遇到具体问题，我可以帮你进一步排查，或为你转接人工客服。','2026-11-25 10:15:01.480'),('DongM_1795574103196_ad4b65','DongS_1795574103192_35c641','user','你好','2026-11-25 10:35:03.197'),('DongM_1795574105418_0ec8af','DongS_1795574103192_35c641','assistant','你好呀～欢迎来到闲鱼客服，很高兴为你服务😊\n\n请问有什么可以帮你的？比如闲置发布、商品搜索、交易流程、物流或售后问题，都可以告诉我～','2026-11-25 10:35:05.419'),('DongSeedMsg_001','DongSeedSession_001','user','发布商品时最多能上传几张图片？','2026-11-15 09:20:00.000'),('DongSeedMsg_002','DongSeedSession_001','assistant','单个商品最多可上传 9 张图片，建议按「整体外观、细节、瑕疵、配件、包装」的顺序上传，并在描述中标注成色，能明显提升成交率。','2026-11-15 09:20:30.000'),('DongSeedMsg_003','DongSeedSession_001','user','可以上传视频吗？','2026-11-15 09:25:00.000'),('DongSeedMsg_004','DongSeedSession_001','assistant','可以。二手商品支持上传短视频展示外观和功能，视频建议控制在 30 秒内，画面清晰、光线充足，便于买家判断商品状态。','2026-11-15 09:26:00.000'),('DongSeedMsg_005','DongSeedSession_002','user','买家拍下商品后一直不付款，我该怎么办？','2026-11-16 10:05:00.000'),('DongSeedMsg_006','DongSeedSession_002','assistant','买家拍下后通常有付款时限，超时未付款系统会自动关闭订单。您也可以主动提醒买家，若对方明确表示不要了，可协商关闭交易，避免占用库存。','2026-11-16 10:06:00.000'),('DongSeedMsg_007','DongSeedSession_002','user','关闭交易会影响我的信用吗？','2026-11-16 10:11:00.000'),('DongSeedMsg_008','DongSeedSession_002','assistant','正常协商关闭不会影响信用分。频繁因缺货或临时变价关闭交易可能被判定为违约，建议在发布时如实填写库存与价格。','2026-11-16 10:12:00.000'),('DongSeedMsg_009','DongSeedSession_003','user','买家申请退款后，钱多久能退到账？','2026-11-17 14:30:00.000'),('DongSeedMsg_010','DongSeedSession_003','assistant','卖家同意退款后，款项按原支付渠道退回，通常 1 到 3 个工作日到账，具体以支付平台处理时间为准。若超时未到账，可在订单详情中查看退款进度。','2026-11-17 14:31:00.000'),('DongSeedMsg_011','DongSeedSession_003','user','如果卖家拒绝退款呢？','2026-11-17 14:35:00.000'),('DongSeedMsg_012','DongSeedSession_003','assistant','卖家拒绝后买家可申请平台介入，需在页面提交聊天记录、商品照片等凭证，平台会在核实后给出处理结果。','2026-11-17 14:36:00.000'),('DongSeedMsg_013','DongSeedSession_004','user','怎么把商品设置成包邮？','2026-11-18 19:02:00.000'),('DongSeedMsg_014','DongSeedSession_004','assistant','在发布或编辑页面的运费选项中勾选「包邮」即可，包邮商品在搜索列表中更醒目。建议先核算快递成本，避免亏本。','2026-11-18 19:03:00.000'),('DongSeedMsg_015','DongSeedSession_004','user','可以只对部分地区包邮吗？','2026-11-18 19:07:00.000'),('DongSeedMsg_016','DongSeedSession_004','assistant','当前运费模板支持按地区设置，可在「运费设置」中选择指定地区包邮，其余地区按实际运费收取。','2026-11-18 19:08:00.000'),('DongSeedMsg_017','DongSeedSession_005','user','闲鱼验货宝是什么服务？','2026-11-19 11:15:00.000'),('DongSeedMsg_018','DongSeedSession_005','assistant','验货宝是平台提供的第三方验货服务，买家下单后商品先寄至验货中心，由专业人员检测真伪与成色并出具报告，确认无误后再发给买家，适合数码、潮玩等高价值商品。','2026-11-19 11:18:00.000'),('DongSeedMsg_019','DongSeedSession_006','user','账号被限制登录了怎么申诉？','2026-11-20 16:40:00.000'),('DongSeedMsg_020','DongSeedSession_006','assistant','请在登录页面点击「申诉」入口，按提示提交身份证明、账号使用说明等材料，平台会在 1 到 3 个工作日内反馈结果。期间请勿重复提交，以免延长审核时间。','2026-11-20 16:44:00.000'),('DongSeedMsg_021','DongSeedSession_007','user','发布闲置一直审核不通过是什么原因？','2026-11-21 08:55:00.000'),('DongSeedMsg_022','DongSeedSession_007','assistant','常见原因包括图片含水印或联系方式、描述中出现外部平台名称、商品属于禁售品类。建议删除违规内容后重新提交，仍不通过可查看系统给出的具体驳回理由。','2026-11-21 08:58:00.000'),('DongSeedMsg_023','DongSeedSession_008','user','同城自提怎么保障安全？','2026-11-22 20:10:00.000'),('DongSeedMsg_024','DongSeedSession_008','assistant','建议选择商场、地铁站等公共场所当面交易，当面验货后再确认收货；不要提前脱离平台转账，也不要向对方透露验证码等敏感信息。','2026-11-22 20:13:00.000');
/*!40000 ALTER TABLE `dongmessage` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `dongsession`
--

DROP TABLE IF EXISTS `dongsession`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dongsession` (
  `DongId` varchar(32) COLLATE utf8mb4_general_ci NOT NULL COMMENT '会话ID',
  `DongTitle` varchar(100) COLLATE utf8mb4_general_ci NOT NULL DEFAULT '新的对话' COMMENT '会话标题',
  `DongStatus` varchar(16) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'active' COMMENT '会话状态：active/closed',
  `DongMessageCount` int NOT NULL DEFAULT '0' COMMENT '消息条数',
  `DongSummary` text COLLATE utf8mb4_general_ci COMMENT '早期对话压缩摘要',
  `DongCreatedAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `DongUpdatedAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`DongId`),
  KEY `DongIdxSessionUpdated` (`DongUpdatedAt`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='AI 客服会话表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dongsession`
--

LOCK TABLES `dongsession` WRITE;
/*!40000 ALTER TABLE `dongsession` DISABLE KEYS */;
INSERT INTO `dongsession` VALUES ('DongSeedSession_001','商品详情页能上传几张图片','active',4,NULL,'2026-11-15 09:20:00.000','2026-11-15 09:26:00.000'),('DongSeedSession_002','买家拍下不付款怎么办','active',4,NULL,'2026-11-16 10:05:00.000','2026-11-16 10:12:00.000'),('DongSeedSession_003','退款多久能到账','active',4,NULL,'2026-11-17 14:30:00.000','2026-11-17 14:36:00.000'),('DongSeedSession_004','如何设置包邮','active',4,NULL,'2026-11-18 19:02:00.000','2026-11-18 19:08:00.000'),('DongSeedSession_005','闲鱼验货宝是什么','closed',2,NULL,'2026-11-19 11:15:00.000','2026-11-19 11:18:00.000'),('DongSeedSession_006','账号被封如何申诉','closed',2,NULL,'2026-11-20 16:40:00.000','2026-11-20 16:44:00.000'),('DongSeedSession_007','发布闲置审核不通过','active',2,NULL,'2026-11-21 08:55:00.000','2026-11-21 08:58:00.000'),('DongSeedSession_008','同城自提如何保障安全','active',2,NULL,'2026-11-22 20:10:00.000','2026-11-22 20:13:00.000'),('DongS_1795572522893_d4de1c','你好，介绍下你自己','active',1,NULL,'2026-11-25 10:08:42.895','2026-11-25 10:08:42.921'),('DongS_1795572788304_2d6ead','你好','active',5,NULL,'2026-11-25 10:13:08.305','2026-11-25 10:13:58.704'),('DongS_1795572806177_3a0fd1','如何发布闲置？','active',1,NULL,'2026-11-25 10:13:26.178','2026-11-25 10:13:26.182'),('DongS_1795572861313_58f929','如何发布闲置商品？','active',2,NULL,'2026-11-25 10:14:21.314','2026-11-25 10:14:28.914'),('DongS_1795572895086_7264ee','如何发布闲置商品？','active',2,NULL,'2026-11-25 10:14:55.087','2026-11-25 10:15:01.481'),('DongS_1795574103192_35c641','你好','active',2,NULL,'2026-11-25 10:35:03.193','2026-11-25 10:35:05.421');
/*!40000 ALTER TABLE `dongsession` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `donguser`
--

DROP TABLE IF EXISTS `donguser`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `donguser` (
  `DongId` int NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `DongUsername` varchar(32) COLLATE utf8mb4_general_ci NOT NULL COMMENT '用户名',
  `DongPasswordHash` varchar(64) COLLATE utf8mb4_general_ci NOT NULL COMMENT '密码哈希',
  `DongNickname` varchar(32) COLLATE utf8mb4_general_ci NOT NULL DEFAULT '新用户' COMMENT '昵称',
  `DongPhone` varchar(20) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '手机号',
  `DongAvatar` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT '头像',
  `DongCreatedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  PRIMARY KEY (`DongId`),
  UNIQUE KEY `DongUkUsername` (`DongUsername`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='用户表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `donguser`
--

LOCK TABLES `donguser` WRITE;
/*!40000 ALTER TABLE `donguser` DISABLE KEYS */;
INSERT INTO `donguser` VALUES (1,'dongqiuyuan','e10adc3949ba59abbe56e057f20f883e','董琦媛','13800000001',NULL,'2026-11-30 13:55:23'),(2,'zhangwei','e10adc3949ba59abbe56e057f20f883e','张伟','13800000002',NULL,'2026-11-30 13:55:23'),(3,'liuyang','e10adc3949ba59abbe56e057f20f883e','刘洋','13800000003',NULL,'2026-11-30 13:55:23'),(4,'wangfang','e10adc3949ba59abbe56e057f20f883e','王芳','13800000004',NULL,'2026-11-30 13:55:23'),(5,'chenjing','e10adc3949ba59abbe56e057f20f883e','陈静','13800000005',NULL,'2026-11-30 13:55:23'),(6,'liming','e10adc3949ba59abbe56e057f20f883e','李明','13800000006',NULL,'2026-11-30 13:55:23'),(7,'zhaolei','e10adc3949ba59abbe56e057f20f883e','赵磊','13800000007',NULL,'2026-11-30 13:55:23'),(8,'sunna','e10adc3949ba59abbe56e057f20f883e','孙娜','13800000008',NULL,'2026-11-30 13:55:23'),(9,'testuser','e10adc3949ba59abbe56e057f20f883e','??',NULL,NULL,'2026-11-30 13:57:25');
/*!40000 ALTER TABLE `donguser` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-30 14:03:33
