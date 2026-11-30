/**
 * 姓名：董琦媛 | 学号：24001010728 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash
 * 生成 2 个示例知识库 docx 文件（闲鱼交易规则 / 闲鱼售后政策）
 */
const DongFs = require('fs');
const DongPath = require('path');
const DongAdmZip = require('adm-zip');

const DongSeedDir = DongPath.join(__dirname, '..', 'seed');

function DongEscape(DongText) {
  return String(DongText)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function DongBuildDocx(DongParagraphs) {
  const DongZip = new DongAdmZip();

  DongZip.addFile(
    '[Content_Types].xml',
    Buffer.from(
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
        '<Default Extension="xml" ContentType="application/xml"/>' +
        '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
        '</Types>',
      'utf8'
    )
  );

  DongZip.addFile(
    '_rels/.rels',
    Buffer.from(
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
        '</Relationships>',
      'utf8'
    )
  );

  const DongBody = DongParagraphs.map(function (DongItem) {
    const DongIsTitle = DongItem.DongTitle === true;
    const DongRunProps = DongIsTitle ? '<w:rPr><w:b/><w:sz w:val="32"/></w:rPr>' : '';
    return (
      '<w:p><w:r>' +
      DongRunProps +
      '<w:t xml:space="preserve">' +
      DongEscape(DongItem.DongText) +
      '</w:t></w:r></w:p>'
    );
  }).join('');

  DongZip.addFile(
    'word/document.xml',
    Buffer.from(
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
        '<w:body>' +
        DongBody +
        '</w:body></w:document>',
      'utf8'
    )
  );

  return DongZip.toBuffer();
}

const DongTradeRules = [
  { DongText: '闲鱼二手交易平台交易规则', DongTitle: true },
  { DongText: '一、发布规则：用户发布的闲置商品需如实描述成色、规格、瑕疵和使用情况，禁止发布违禁品、假冒商品及法律法规禁止交易的物品。' },
  { DongText: '二、交易流程：买家拍下商品后需在 30 分钟内完成付款，超时订单自动关闭；卖家应在 48 小时内发货，预售商品需在商品页明确标注发货时间。' },
  { DongText: '三、面交规则：支持同城面交的商品，建议在公共场所交易并当场验货；平台提醒用户勿脱离平台私下转账，脱离平台交易产生的纠纷平台不承担赔付责任。' },
  { DongText: '四、发货与物流：卖家发货后需在订单内填写真实物流单号，虚假发货经核实将扣除信用分并限制发布功能 7 天。' },
  { DongText: '五、信用与处罚：平台信用分满分 100 分，违规发布违禁品扣 20 分，虚假发货扣 10 分，恶意骚扰他人扣 15 分；信用分低于 60 分将限制交易功能。' },
  { DongText: '六、纠纷处理：买卖双方产生争议时可申请平台客服介入，平台在 48 小时内给出处理意见；对处理结果有异议可申请二次复核。' },
];

const DongAfterSales = [
  { DongText: '闲鱼二手交易平台售后与退换货政策', DongTitle: true },
  { DongText: '一、七天无理由：个人闲置商品默认不适用七天无理由退货，商家类卖家（店铺商品）需按商品页标注执行，标注"支持七天无理由"的商品可在签收后 7 天内申请退货。' },
  { DongText: '二、商品与描述不符：收到商品后发现与描述严重不符（如型号错误、功能损坏、缺少主要配件），买家可在确认收货后 3 天内发起退款申请，并上传实拍照片与聊天记录作为凭证。' },
  { DongText: '三、退款时效：卖家同意退款后，平台在 1 个工作日内原路退回；微信、支付宝渠道一般 1 至 3 个工作日到账，银行卡渠道最长 7 个工作日。' },
  { DongText: '四、退货物流：责任在卖家的退货，退货运费由卖家承担；责任在买家的退货，运费由买家承担；责任不明的由平台介入判定。' },
  { DongText: '五、售后客服时间：在线客服服务时间为每日 9:00 至 22:00，22:00 之后提交的售后申请将在次日 9:00 起按顺序处理。' },
  { DongText: '六、转人工规则：涉及金额超过 500 元的纠纷、疑似诈骗、账号被盗等情况，在线客服将直接为用户转接人工客服专员处理。' },
];

DongFs.mkdirSync(DongSeedDir, { recursive: true });
DongFs.writeFileSync(DongPath.join(DongSeedDir, '闲鱼平台交易规则.docx'), DongBuildDocx(DongTradeRules));
DongFs.writeFileSync(DongPath.join(DongSeedDir, '闲鱼售后与退换货政策.docx'), DongBuildDocx(DongAfterSales));

console.log('示例知识库文件生成完成：', DongFs.readdirSync(DongSeedDir));
