// 账单：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const R11 = [{ k: '转账', i: '../assets/avatars/sail.svg', n: '转账给老周', s: '11月22日 19:30', a: '−58.00' }, { k: '红包', i: '../assets/avatars/orchid.svg', n: '姑姑的红包', s: '11月11日 08:15', a: '+20.00' }];
const R = [
  { k: '红包', i: '../assets/avatars/lotus.svg', n: '妈妈的红包', s: '12月28日 10:21', a: '+88.00' },
  { k: '转账', i: '../assets/avatars/tea.svg', n: '转账给何师傅', s: '12月27日 18:40', a: '−260.00' },
  { k: '充值', d: 1, n: '充值到零钱', s: '12月27日 09:12', a: '+1,000.00' },
  { k: '红包', i: '../assets/avatars/mountain.svg', n: '发到「相亲相爱一家人」', s: '12月26日 20:05', a: '−66.00' },
  { k: '转账', i: '../assets/avatars/cat.svg', n: '林晓雨转来', s: '12月25日 13:22', a: '+132.00' },
  { k: '提现', d: 1, n: '提现到工商银行', s: '12月24日 11:47', a: '−500.00' }
];
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { t: 0, m: '12月' }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const n = ['全部', '红包', '转账', '充值', '提现'];
    return { brand, m: S.m, o: S.m === '12月' ? '326.00' : '58.00', i: S.m === '12月' ? '220.00' : '20.00', mon: () => this.ask('m', { title: '选月份', val: S.m, opts: ['12月', '11月'], fn: v => this.setState({ m: v }) }), rows: (S.m === '12月' ? R : R11).filter(r => !S.t || r.k === n[S.t]), tabs: n.map((t, i) => ({ t, bg: i === S.t ? brand : 'var(--surface-pressed)', c: i === S.t ? 'var(--ink-on-brand)' : 'var(--ink)', go: () => this.setState({ t: i }) })) };
  }
}

Page.mount(Component);
