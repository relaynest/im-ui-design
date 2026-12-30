// 反馈和申诉：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const D = [
  { k: 1, n: '福利官小美', i: '../assets/avatars/persimmon.svg', s: '封号申诉', a: '等 3 小时', f: '已封号', risk: 1, ap: 1, x: '我只是帮朋友转发，不知道是骗人的，请解封。', r: '封号记录 12-25 11:20，刷单诈骗', z: '已封号，零钱冻结' },
  { k: 2, n: '苏念', i: '../assets/avatars/orchid.svg', s: '禁言申诉', a: '等 2 小时', f: '禁言中', risk: 1, ap: 1, x: '我在花友会发的是自己种的花，不是广告。', r: '禁言记录 12-26 09:12，发广告', z: '禁言中，还剩 5 天' },
  { k: 3, n: '李文博', i: '../assets/avatars/mountain.svg', s: '充值没到账', a: '等 1 小时', f: '反馈', x: '我转了 2,000 元，零钱没有增加。', r: 'CZ20261226141503318，异常', z: '正常' },
  { k: 4, n: 'sunny_k', i: '../assets/avatars/dog.svg', s: '忘记密码', a: '等 40 分', f: '反馈', x: '我用账号注册的，没有绑手机，忘记密码了。', r: '没有实名，没有手机号', z: '正常' },
  { k: 5, n: '妈妈', i: '../assets/avatars/lotus.svg', s: '意见', a: '等 12 分', f: '反馈', x: '大字版的字能不能再大一点？', r: '无', z: '正常' }
];
const ACTS = {};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { l: D, k: 1, d: false, msg: '', rep: '' }; }
  
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const L = S.l, cur = L.find(r => r.k === S.k) || L[0] || {};
    const done = () => { const i = L.findIndex(r => r.k === cur.k), l = L.filter(r => r.k !== cur.k); this.setState({ l, k: (l[Math.min(i, l.length - 1)] || {}).k, d: false, msg: '已处理：' + cur.n }); };
    const q = L.map(r => ({ ...r, sel: r.k === cur.k ? 'var(--brand-tint)' : 'transparent', fc: r.risk ? 'var(--danger-strong)' : 'var(--ink-muted)', go: () => this.setState({ k: r.k, msg: '' }) }));
    cur.nap = !cur.ap;
    return { brand, x: () => {}, rep: S.rep, e: S.e, onRep: e => this.setState({ rep: e.target.value, e: '' }), send: () => { if (!S.rep.trim()) return this.setState({ e: '请先写回复' }); done(); this.setState({ rep: '', e: '' }); }, q, cur, done, empty: !L.length, has: L.length > 0, more: S.more || 0, msg: S.msg, dlg: S.d, open: () => this.setState({ d: true }), shut: () => this.setState({ d: false }) };
  }
}

Page.mount(Component);
