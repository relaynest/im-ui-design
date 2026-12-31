// 帮助与反馈：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {"a0": {"title": "转账转错了怎么办", "text": "对方没收款：在转账详情里撤回。对方已收款：先请对方退回，不退再找客服。", "info": true}, "a1": {"title": "红包没领完，钱去哪了", "text": "过了领取期限，剩下的钱自动退回零钱。期限在红包详情里能看到。", "info": true}, "a2": {"title": "充值多久到账", "text": "财务在银行流水里看到你的钱，就会存入零钱，工作时间一般 30 分钟内。没写附言会慢一些。", "info": true}, "a3": {"title": "提现多久到账", "text": "财务在工作日 9:00 到 18:00 审核并转账，一般 30 分钟内处理。超过一天没到，请找客服。", "info": true}, "a4": {"title": "账号被封，怎么申诉", "text": "在「提意见」里写清楚情况，工作人员看到后会回复，结果在「处理进度」里看。", "info": true}, "a5": {"toast": "现在是休息时间，9:00 到 21:00 有人回复"}, "a6": {"title": "提意见", "input": true, "val": "", "ph": "写写遇到的问题", "toast": "已收到，谢谢", "ok": "保存", "need": "请写下内容"}, "a7": {"title": "处理进度", "text": "12月27日的反馈「图片发不出去」，正在处理。", "info": true}};
class Component extends Page {
  constructor(p) { super(p); this.state = {}; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    /* 零钱关闭以后，已经转了钱的人从这里还能找到单号和附言 */
    const left = !Feat.get('wallet') && TopUp.left();
    return { brand, left: left && [K.title('没完结的充值'), left.slice(0, 2)] };
  }
}

Page.mount(Component);
