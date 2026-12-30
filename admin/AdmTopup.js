// 充值确认：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const D = [
  { k: 1, n: '宁远', i: '../assets/avatars/koi.svg', s: '12-28 10:35', a: '500.00', code: 'CZ4817', f: '附言对得上', name: '宁＊，和实名一致', card: '银行卡 6021', old: '6 笔，都正常', tip: '没有异常' },
  { k: 2, n: '李文博', i: '../assets/avatars/mountain.svg', s: '12-28 09:52', a: '2,000.00', code: '没有写', risk: 1, f: '没写附言', name: '李＊＊，和实名一致', card: '银行卡 2205', old: '1 笔异常', tip: '没写附言，请按户名和金额在银行流水里找' },
  { k: 3, n: '周建', i: '../assets/avatars/sail.svg', s: '12-28 09:30', a: '20,000.00', code: 'CZ4802', f: '需要复核', name: '周＊，和实名一致', card: '银行卡 1175', old: '4 笔，都正常', tip: '没有异常' },
  { k: 4, n: 'Ahmad Faiz', i: '../assets/avatars/sail.svg', s: '12-28 09:18', a: '800.00', code: 'CZ4799', risk: 1, f: '付款人不同', name: '陈＊＊，和实名不一致', card: '银行卡 5580', old: '2 笔，都正常', tip: '付款人不是本人，应该退回' },
  { k: 5, n: '林晓雨', i: '../assets/avatars/cat.svg', s: '12-28 09:05', a: '300.00', code: 'CZ4791', f: '附言对得上', name: '林＊＊，和实名一致', card: '银行卡 5518', old: '9 笔，都正常', tip: '没有异常' }
];
const ACTS = {};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { l: D, k: 1, d: false, msg: '', no: '', amt: '', ck: false, e: '', used: ['B771204418820'] }; }
  
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const L = S.l, cur = L.find(r => r.k === S.k) || L[0] || {};
    const done = () => { const i = L.findIndex(r => r.k === cur.k), l = L.filter(r => r.k !== cur.k); this.setState({ l, k: (l[Math.min(i, l.length - 1)] || {}).k, d: false, msg: '已处理：' + cur.n }); };
    const q = L.map(r => ({ ...r, sel: r.k === cur.k ? 'var(--brand-tint)' : 'transparent', fc: r.risk ? 'var(--danger-strong)' : 'var(--ink-muted)', go: () => this.setState({ k: r.k, msg: '' }) }));
    const F = {}; ["no", "amt"].forEach(k => { F[k] = S[k] || ''; F['on_' + k] = e => this.setState({ [k]: e.target.value, e: '' }); });
    const num = x => parseFloat(String(x).replace(/,/g, '')) || 0, fm = x => x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    cur.tc = cur.risk ? '#B02F20' : '#1F5A3C';
    const clr = { no: '', amt: '', ck: false, e: '' }, fin = () => { done(); this.setState(clr); }, real = num(S.amt), want = num(cur.a), dif = real > 0 && real !== want, big = real >= 10000;
    const pass = () => {
      const e = !F.no.trim() ? '请填写银行流水号' : S.used.includes(F.no.trim()) ? '这个流水号已经用过了，请再核对' : !(real > 0) ? '请填写银行实际到账金额' : !S.ck ? '请先确认已在银行流水里看到这笔钱' : '';
      if (e) return this.setState({ e });
      this.ask('ps', { title: big ? '提交给财务主管复核？' : '给' + cur.n + '存入 ' + fm(real) + ' 元？', text: dif ? '用户申请 ' + cur.a + ' 元，银行实际到账 ' + fm(real) + ' 元，按实际到账存入。' : '银行流水号 ' + F.no, ok: big ? '提交复核' : '存入零钱', toast: big ? '已提交复核' : '已存入，并通知用户', fn: () => { this.setState(s => ({ used: [...s.used, F.no.trim()] })); fin(); } });
    };
    return { brand, x: () => {}, ...F, e: S.e, ck: S.ck, onCk: e => this.setState({ ck: e.target.checked, e: '' }), pass, fin, okT: big ? '提交复核' : dif ? '按实际到账存入' : '存入零钱', q: q.map(r => ({ ...r, go: () => { r.go(); this.setState(clr); } })), cur, done, empty: !L.length, has: L.length > 0, more: S.more || 0, msg: S.msg, dlg: S.d, open: () => this.setState({ d: true }), shut: () => this.setState({ d: false }) };
  }
}

Page.mount(Component);
