// 钱包：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { show: true }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    return { brand, rows: Acct.bills().slice(0, 3).map(b => ({ ...b, d: !b.i, s: Acct.day(b.at) + (/^(待核对|已驳回)$/.test(b.st) ? '　' + b.st : ''), a: Acct.sign(b.fen), href: 'BillDetail.html?from=wallet&id=' + b.id })), money: S.show ? K.yuan(Acct.bal()) : '＊＊＊＊', eyeText: S.show ? '隐藏' : '显示', eye: () => this.setState({ show: !S.show }) };
  }
}

Page.mount(Component);
