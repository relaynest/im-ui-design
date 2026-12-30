// 收款：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {}, ID = 'TF20261228102105338';
class Component extends Page {
  constructor(p) { super(p); this.state = { s: Acct.has(ID) ? 1 : 0 }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    return { brand, wait: !S.s, fin: !!S.s, t: ['等你收款', '已收款，存入零钱', '已退回给陈立'][S.s], bg: ['var(--warning)', brand, 'var(--ink-muted)'][S.s], ico: ['M12 7v5.500l3.500 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M5 12.500l5 5 9-11', 'M9 7L4 12l5 5M4 12h11a5 5 0 0 1 0 10'][S.s], take: () => { Acct.got({ id: ID, k: '转账', n: '陈立转来', i: '../assets/avatars/moon.svg', fen: 4500, memo: '昨天的午饭' }); this.setState({ s: 1 }); }, back: () => this.setState({ s: 2 }) };
  }
}

Page.mount(Component);
