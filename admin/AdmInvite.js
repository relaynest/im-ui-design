// 邀请码：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ROWS = [{"k": "0", "c": ["HQ8M26", {"t": "宁远", "i": "../assets/avatars/koi.svg"}, "用户邀请", "3 / 20", "长期", {"t": "可用", "c": "green"}]}, {"k": "1", "c": ["XY72KD", {"t": "林晓雨", "i": "../assets/avatars/cat.svg"}, "用户邀请", "5 / 20", "长期", {"t": "可用", "c": "green"}]}, {"k": "2", "c": ["B2026A", {"t": "阿明", "i": "../assets/avatars/dog.svg"}, "后台批次", "212 / 500", "2027-01-27", {"t": "可用", "c": "green"}]}, {"k": "3", "c": ["TWM884", {"t": "Tan Wei Ming", "i": "../assets/avatars/tea.svg"}, "用户邀请", "20 / 20", "长期", {"t": "已用完", "c": "gray"}]}, {"k": "4", "c": ["FL9999", {"t": "福利官小美", "i": "../assets/avatars/persimmon.svg"}, "用户邀请", "20 / 20", "长期", {"t": "已停用", "c": "red"}]}, {"k": "5", "c": ["B2026N", {"t": "阿明", "i": "../assets/avatars/dog.svg"}, "后台批次", "96 / 100", "2026-12-20", {"t": "已过期", "c": "gray"}]}, {"k": "6", "c": ["ZHJ036", {"t": "周建", "i": "../assets/avatars/sail.svg"}, "用户邀请", "1 / 20", "长期", {"t": "可用", "c": "green"}]}];

const ACTS = {};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { rows: ROWS }; }
  
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const T = c => typeof c === 'string' ? c : c.t, F = [[2, S.f0 || ''],[5, S.f1 || '']], q = (S.q || '').trim();
    const hit = S.rows.filter(r => (!q || r.c.some(c => T(c).includes(q))) && F.every(([i, v]) => !v || T(r.c[i]).includes(v)));
    const pn = Math.max(1, Math.ceil(hit.length / 8)), pg = Math.min(S.pg || 1, pn), to = n => () => this.setState({ pg: n });
    const put = (r, i, v) => this.setState(s => ({ rows: s.rows.map(x => x.k === r.k ? { ...x, c: x.c.map((c, j) => j === i ? v : c) } : x) })), del = r => this.setState(s => ({ rows: s.rows.filter(x => x.k !== r.k) })), add = c => this.setState(s => ({ rows: [{ k: 'n' + Date.now() + s.rows.length, c }, ...s.rows], pg: 1 }));
    const C = { green: ['var(--success-tint)', 'var(--success-tint-ink)'], red: ['var(--danger-tint)', 'var(--danger-tint-ink)'], amber: ['var(--tag-ext-bg)', 'var(--tag-ext-ink)'], gray: ['var(--surface-pressed)', 'var(--ink-label)'], blue: ['var(--brand-tint)', 'var(--brand-tint-ink)'] }, AL = ["left", "left", "left", "right", "left", "left"];
    const op = (t, d, red) => ({ t, c: red ? 'var(--danger-text)' : 'var(--brand-text)', go: () => d.title ? this.ask('op' + t, d) : d() }), link = (t, h) => ({ t, h: h + '.html' }), RS = ['违反使用规则', '多人举报', '本人申请', '误操作，恢复', '其他'];
    const ops = r => [op('看邀请了谁', { title: r.c[0] + ' 邀请的人', text: '已用 ' + r.c[3] + '。最近：安然、小杰、李文博', info: true }), r.c[5].t === '可用' ? op('停用', { title: '停用 ' + r.c[0] + '？', text: '停用后不能再用它注册，已经注册的人不受影响', sel: ['发广告', '批量注册', '其他'], ok: '停用', danger: true, toast: '已停用', fn: () => put(r, 5, { t: '已停用', c: 'red' }) }, true) : r.c[5].t === '已停用' && op('恢复', () => { put(r, 5, { t: '可用', c: 'green' }); this.say('已恢复'); })].filter(Boolean);
    const sets = {}; [0,1].forEach(k => { sets['f' + k] = S['f' + k] || ''; sets['onF' + k] = e => this.setState({ ['f' + k]: e.target.value, pg: 1 }); });
    return { brand, x: () => {}, ...sets, q: S.q || '', onQ: e => this.setState({ q: e.target.value, pg: 1 }), cnt: hit.length, none: !hit.length,
      rows: hit.slice((pg - 1) * 8, pg * 8).map(r => ({ c: r.c.map((c, i) => { const o = typeof c === 'string' ? { t: c } : c, z = C[o.c]; return { t: o.t, i: o.i || '', al: AL[i], ch: !!z, tx: !z, bg: z ? z[0] : '', fg: z ? z[1] : '' }; }), ops: ops(r) })),
      pages: [{ t: '上一页', n: Math.max(1, pg - 1) }, ...Array.from({ length: pn }, (_, i) => ({ t: String(i + 1), n: i + 1 })), { t: '下一页', n: Math.min(pn, pg + 1) }].map(p => ({ t: p.t, a: /\d/.test(p.t) ? '第 ' + p.t + ' 页' : p.t, bg: p.t === String(pg) ? brand : 'var(--surface-pressed)', c: p.t === String(pg) ? 'var(--ink-on-brand)' : 'var(--ink)', go: to(p.n) })), mk: () => this.ask('mk', { title: '生成邀请码', text: '一个批次码可以给很多人用', input: true, num: true, ph: '最多给多少人用', sel: ['30 天有效', '7 天有效', '长期有效'], ok: '生成', toast: '已生成，可以复制发出去了', fn: (v, s) => add(['B' + String(S.rows.length + 1000) + 'K', { t: '阿明', i: '../assets/avatars/dog.svg' }, '后台批次', '0 / ' + v, s.startsWith('长') ? '长期' : s, { t: '可用', c: 'green' }]) }) };
  }
}

Page.mount(Component);
