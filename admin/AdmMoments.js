// 动态审核：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ROWS = [{"k": "0", "c": [{"t": "老街茶叶", "i": "../assets/avatars/mountain.svg"}, "新茶到店，加我领试喝", "无图", {"t": "广告", "c": "amber"}, "12-28 09:20", {"t": "待审核", "c": "amber"}]}, {"k": "1", "c": [{"t": "晚风", "i": "../assets/avatars/moon.svg"}, "又是一个人看海的晚上", "1 张图", {"t": "举报", "c": "red"}, "12-28 01:12", {"t": "待审核", "c": "amber"}]}, {"k": "2", "c": [{"t": "日结小助手", "i": "../assets/avatars/persimmon.svg"}, "在家兼职，一天三百", "2 张图", {"t": "诈骗词", "c": "red"}, "12-27 21:40", {"t": "待审核", "c": "amber"}]}, {"k": "3", "c": [{"t": "苏念", "i": "../assets/avatars/orchid.svg"}, "窗台上这盆兰花开了", "1 张图", {"t": "抽查", "c": "gray"}, "12-27 08:30", {"t": "待审核", "c": "amber"}]}, {"k": "4", "c": [{"t": "Ahmad Faiz", "i": "../assets/avatars/sail.svg"}, "Selamat pagi dari Penang", "1 张图", {"t": "抽查", "c": "gray"}, "12-27 07:58", {"t": "待审核", "c": "amber"}]}, {"k": "5", "c": [{"t": "安然", "i": "../assets/avatars/persimmon.svg"}, "搬新家了", "3 张图", {"t": "抽查", "c": "gray"}, "12-26 20:11", {"t": "待审核", "c": "amber"}]}, {"k": "6", "c": [{"t": "周建", "i": "../assets/avatars/sail.svg"}, "周六徒步路线定了", "无图", {"t": "抽查", "c": "gray"}, "12-26 21:06", {"t": "已通过", "c": "green"}]}];

const ACTS = {};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { rows: ROWS }; }
  
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const T = c => typeof c === 'string' ? c : c.t, F = [[3, S.f0 || ''],[5, S.f1 || '']], q = (S.q || '').trim();
    const hit = S.rows.filter(r => (!q || r.c.some(c => T(c).includes(q))) && F.every(([i, v]) => !v || T(r.c[i]).includes(v)));
    const pn = Math.max(1, Math.ceil(hit.length / 8)), pg = Math.min(S.pg || 1, pn), to = n => () => this.setState({ pg: n });
    const put = (r, i, v) => this.setState(s => ({ rows: s.rows.map(x => x.k === r.k ? { ...x, c: x.c.map((c, j) => j === i ? v : c) } : x) })), del = r => this.setState(s => ({ rows: s.rows.filter(x => x.k !== r.k) })), add = c => this.setState(s => ({ rows: [{ k: 'n' + Date.now() + s.rows.length, c }, ...s.rows], pg: 1 }));
    const C = { green: ['var(--success-tint)', 'var(--success-tint-ink)'], red: ['var(--danger-tint)', 'var(--danger-tint-ink)'], amber: ['var(--tag-ext-bg)', 'var(--tag-ext-ink)'], gray: ['var(--surface-pressed)', 'var(--ink-label)'], blue: ['var(--brand-tint)', 'var(--brand-tint-ink)'] }, AL = ["left", "left", "left", "left", "left", "left"];
    const op = (t, d, red) => ({ t, c: red ? 'var(--danger-text)' : 'var(--brand-text)', go: () => d.title ? this.ask('op' + t, d) : d() }), link = (t, h) => ({ t, h: h + '.html' }), RS = ['违反使用规则', '多人举报', '本人申请', '误操作，恢复', '其他'];
    const ops = r => r.c[5].t === '待审核' ? [op('通过', () => { put(r, 5, { t: '已通过', c: 'green' }); this.say('已通过'); }), op('删除', { title: '删除这条动态？', text: '会通知发布人，并说明原因', sel: ['广告', '诈骗', '色情低俗', '侵权', '其他'], ok: '删除', danger: true, toast: '已删除并通知', fn: () => put(r, 5, { t: '已删除', c: 'red' }) }, true)] : [op('重新审核', () => { put(r, 5, { t: '待审核', c: 'amber' }); this.say('已放回待审核'); })];
    const sets = {}; [0,1].forEach(k => { sets['f' + k] = S['f' + k] || ''; sets['onF' + k] = e => this.setState({ ['f' + k]: e.target.value, pg: 1 }); });
    return { brand, x: () => {}, ...sets, q: S.q || '', onQ: e => this.setState({ q: e.target.value, pg: 1 }), cnt: hit.length, none: !hit.length,
      rows: hit.slice((pg - 1) * 8, pg * 8).map(r => ({ c: r.c.map((c, i) => { const o = typeof c === 'string' ? { t: c } : c, z = C[o.c]; return { t: o.t, i: o.i || '', al: AL[i], ch: !!z, tx: !z, bg: z ? z[0] : '', fg: z ? z[1] : '' }; }), ops: ops(r) })),
      pages: [{ t: '上一页', n: Math.max(1, pg - 1) }, ...Array.from({ length: pn }, (_, i) => ({ t: String(i + 1), n: i + 1 })), { t: '下一页', n: Math.min(pn, pg + 1) }].map(p => ({ t: p.t, a: /\d/.test(p.t) ? '第 ' + p.t + ' 页' : p.t, bg: p.t === String(pg) ? brand : 'var(--surface-pressed)', c: p.t === String(pg) ? 'var(--ink-on-brand)' : 'var(--ink)', go: to(p.n) })) };
  }
}

Page.mount(Component);
