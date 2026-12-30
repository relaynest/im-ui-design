// 红包管理：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ROWS = [{"k": "0", "c": [{"t": "爸爸", "i": "../assets/avatars/mountain.svg"}, "相亲相爱一家人", "拼手气", "168.00", "8 / 12", "69.60", {"t": "领取中", "c": "amber"}]}, {"k": "1", "c": [{"t": "妈妈", "i": "../assets/avatars/lotus.svg"}, "宁远", "普通", "88.00", "1 / 1", "0.00", {"t": "已领完", "c": "green"}]}, {"k": "2", "c": [{"t": "Tan Wei Ming", "i": "../assets/avatars/tea.svg"}, "Kajang 羽毛球", "拼手气", "100.00", "20 / 20", "0.00", {"t": "已领完", "c": "green"}]}, {"k": "3", "c": [{"t": "陈立", "i": "../assets/avatars/moon.svg"}, "项目组", "普通", "90.00", "7 / 9", "20.00", {"t": "已退回", "c": "gray"}]}, {"k": "4", "c": [{"t": "宁远", "i": "../assets/avatars/koi.svg"}, "相亲相爱一家人", "拼手气", "66.00", "11 / 11", "0.00", {"t": "已领完", "c": "green"}]}, {"k": "5", "c": [{"t": "福利官小美", "i": "../assets/avatars/persimmon.svg"}, "兼职日结群 3", "拼手气", "1.00", "100 / 100", "0.00", {"t": "疑似引流", "c": "red"}]}, {"k": "6", "c": [{"t": "姑姑", "i": "../assets/avatars/orchid.svg"}, "相亲相爱一家人", "专属", "200.00", "1 / 1", "0.00", {"t": "已领完", "c": "green"}]}, {"k": "7", "c": [{"t": "老街茶叶", "i": "../assets/avatars/mountain.svg"}, "老街茶友", "拼手气", "50.00", "50 / 50", "0.00", {"t": "已领完", "c": "green"}]}, {"k": "8", "c": [{"t": "周建", "i": "../assets/avatars/sail.svg"}, "周末徒步群", "拼手气", "36.00", "30 / 36", "5.12", {"t": "已退回", "c": "gray"}]}];

const ACTS = {};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { rows: ROWS }; }
  
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const T = c => typeof c === 'string' ? c : c.t, F = [[2, S.f0 || ''],[6, S.f1 || '']], q = (S.q || '').trim();
    const hit = S.rows.filter(r => (!q || r.c.some(c => T(c).includes(q))) && F.every(([i, v]) => !v || T(r.c[i]).includes(v)));
    const pn = Math.max(1, Math.ceil(hit.length / 8)), pg = Math.min(S.pg || 1, pn), to = n => () => this.setState({ pg: n });
    const put = (r, i, v) => this.setState(s => ({ rows: s.rows.map(x => x.k === r.k ? { ...x, c: x.c.map((c, j) => j === i ? v : c) } : x) })), del = r => this.setState(s => ({ rows: s.rows.filter(x => x.k !== r.k) })), add = c => this.setState(s => ({ rows: [{ k: 'n' + Date.now() + s.rows.length, c }, ...s.rows], pg: 1 }));
    const C = { green: ['var(--success-tint)', 'var(--success-tint-ink)'], red: ['var(--danger-tint)', 'var(--danger-tint-ink)'], amber: ['var(--tag-ext-bg)', 'var(--tag-ext-ink)'], gray: ['var(--surface-pressed)', 'var(--ink-label)'], blue: ['var(--brand-tint)', 'var(--brand-tint-ink)'] }, AL = ["left", "left", "left", "right", "right", "right", "left"];
    const op = (t, d, red) => ({ t, c: red ? 'var(--danger-text)' : 'var(--brand-text)', go: () => d.title ? this.ask('op' + t, d) : d() }), link = (t, h) => ({ t, h: h + '.html' }), RS = ['违反使用规则', '多人举报', '本人申请', '误操作，恢复', '其他'];
    const ops = r => [link('领取明细', 'AdmPacket')];
    const sets = {}; [0,1].forEach(k => { sets['f' + k] = S['f' + k] || ''; sets['onF' + k] = e => this.setState({ ['f' + k]: e.target.value, pg: 1 }); });
    return { brand, x: () => {}, ...sets, q: S.q || '', onQ: e => this.setState({ q: e.target.value, pg: 1 }), cnt: hit.length, none: !hit.length,
      rows: hit.slice((pg - 1) * 8, pg * 8).map(r => ({ c: r.c.map((c, i) => { const o = typeof c === 'string' ? { t: c } : c, z = C[o.c]; return { t: o.t, i: o.i || '', al: AL[i], ch: !!z, tx: !z, bg: z ? z[0] : '', fg: z ? z[1] : '' }; }), ops: ops(r) })),
      pages: [{ t: '上一页', n: Math.max(1, pg - 1) }, ...Array.from({ length: pn }, (_, i) => ({ t: String(i + 1), n: i + 1 })), { t: '下一页', n: Math.min(pn, pg + 1) }].map(p => ({ t: p.t, a: /\d/.test(p.t) ? '第 ' + p.t + ' 页' : p.t, bg: p.t === String(pg) ? brand : 'var(--surface-pressed)', c: p.t === String(pg) ? 'var(--ink-on-brand)' : 'var(--ink)', go: to(p.n) })) };
  }
}

Page.mount(Component);
