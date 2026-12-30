// 付款异常（7 种）：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const D = [{"n": "余额不足", "t": "零钱不够了", "s": "还差 113.50 元。充值后，这笔付款会接着付。", "a": "去充值", "h": "TopUp.html", "a2": "改少一点", "h2": "Transfer.html", "bg": "var(--warning)", "i": "M12 6v8M12 18h.01"}, {"n": "密码错误", "t": "支付密码不对", "s": "还可以试 2 次。输错 5 次，会锁 3 小时。", "a": "再试一次", "h": "TransferPin.html", "a2": "忘记密码", "h2": "ForgotPin.html", "bg": "var(--danger)", "i": "M6 6l12 12M18 6L6 18"}, {"n": "正在处理", "t": "付款还在处理", "s": "先别重复付款。有结果会在「支付助手」告诉你。", "a": "看看进度", "h": "ServiceChat.html", "a2": "回到聊天", "h2": "Chat.html", "bg": "var(--brand)", "i": "M12 7v5.500l3.500 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z"}, {"n": "付款失败", "t": "没有付成功", "s": "钱没有扣。可能是网络断了，请再试一次。", "a": "再试一次", "h": "Transfer.html", "a2": "回到聊天", "h2": "Chat.html", "bg": "var(--danger)", "i": "M6 6l12 12M18 6L6 18"}, {"n": "超过上限", "t": "今天付得够多了", "s": "每天最多付 20,000 元，今天已付 19,850 元。", "a": "改少一点", "h": "Transfer.html", "a2": "看看上限", "h2": "PaySettings.html", "bg": "var(--warning)", "i": "M12 6v8M12 18h.01"}, {"n": "疑似被骗", "t": "先停一停", "s": "对方被多人举报过。转出去的钱很难追回，请先打电话确认。", "a": "先不转了", "h": "Chat.html", "a2": "我确认过，继续", "h2": "TransferPin.html", "bg": "var(--danger)", "i": "M12 6v8M12 18h.01"}, {"n": "没有实名", "t": "要先实名认证", "s": "认证后才能收红包、转账和提现。", "a": "去认证", "h": "RealName.html", "a2": "以后再说", "h2": "Wallet.html", "bg": "var(--brand)", "i": "M12 6v8M12 18h.01"}];
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { t: 0 }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const c = D[S.t];
    return { brand, c, seg: D.map((d, i) => ({ t: d.n, bg2: i === S.t ? 'var(--inverse)' : 'var(--surface-card)', c: i === S.t ? 'var(--ink-on-brand)' : 'var(--ink)', go: () => this.setState({ t: i }) })) };
  }
}

Page.mount(Component);
