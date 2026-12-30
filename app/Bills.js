// 账单：数据来自 ../shared/acct.js，和网页版、钱包是同一份。点一行看这一笔的单号和状态
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { t: +p.t || 0, m: p.m || '12月' }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const n = ['全部', '红包', '转账', '充值', '提现'];
    const L = Acct.bills().filter(b => +b.at.slice(5, 7) + '月' === S.m), D = { 充值: 1, 提现: 1 };
    return { brand, m: S.m, o: K.yuan(Acct.sum(L, 1)), i: K.yuan(Acct.sum(L)), mon: () => this.ask('m', { title: '选月份', val: S.m, opts: ['12月', '11月'], fn: v => this.setState({ m: v }) }), rows: L.filter(r => !S.t || r.k === n[S.t]).map(r => ({ ...r, d: !r.i, s: Acct.day(r.at) + (D[r.k] || /等|驳回|退回/.test(r.st) ? '　' + r.st : ''), a: Acct.sign(r.fen), href: 'BillDetail.html?id=' + r.id })), tabs: n.map((t, i) => ({ t, bg: i === S.t ? brand : 'var(--surface-pressed)', c: i === S.t ? 'var(--ink-on-brand)' : 'var(--ink)', go: () => this.setState({ t: i }) })) };
  }
}

Page.mount(Component);
