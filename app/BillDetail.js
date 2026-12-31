// 账单详情：?id= 指定单号，数据来自 ../shared/acct.js
const ACTS = {"a0": {"title": "申请电子回单？", "text": "生成后发到「支付助手」，可以保存成 PDF", "ok": "申请", "toast": "已申请，好了会通知你", "danger": false}};
class Component extends Page {
  constructor(p) { super(p); this.state = {}; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const b = Acct.bill(this.props.id) || Acct.bill('TF20261227184012093'), way = b.fen > 0 ? '存入' : '付款方式';
    return { brand, up: b.up ? 'TopUpPin.html?o=' + b.id : '', back: this.props.from === 'wallet' ? 'Wallet.html' : 'Bills.html', b: { ...b, d: !b.i, a: Acct.sign(b.fen) }, kv: [b.memo && ['说明', b.memo], ['类型', b.k], ['时间', b.at], [way, '零钱'], ['状态', b.st], ['单号', b.id]].filter(Boolean).map(([k, v]) => ({ k, v })) };
  }
}

Page.mount(Component);
