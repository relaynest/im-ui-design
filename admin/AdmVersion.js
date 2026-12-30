// 版本更新：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ROWS = [{"k": "0", "c": ["1.0.0", "苹果", "首个版本", "建议更新", "62%", "2026-12-20", {"t": "发布中", "c": "green"}]}, {"k": "1", "c": ["1.0.0", "安卓", "首个版本", "建议更新", "71%", "2026-12-20", {"t": "发布中", "c": "green"}]}, {"k": "2", "c": ["0.9.8", "安卓", "修复通话断线", "必须更新", "99%", "2026-12-01", {"t": "已下架", "c": "gray"}]}, {"k": "3", "c": ["0.9.8", "苹果", "修复通话断线", "必须更新", "99%", "2026-12-01", {"t": "已下架", "c": "gray"}]}];

const ACTS = {};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { rows: ROWS }; }
  
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const T = c => typeof c === 'string' ? c : c.t, F = [[1, S.f0 || '']], q = (S.q || '').trim();
    const hit = S.rows.filter(r => (!q || r.c.some(c => T(c).includes(q))) && F.every(([i, v]) => !v || T(r.c[i]).includes(v)));
    const pn = Math.max(1, Math.ceil(hit.length / 8)), pg = Math.min(S.pg || 1, pn), to = n => () => this.setState({ pg: n });
    const put = (r, i, v) => this.setState(s => ({ rows: s.rows.map(x => x.k === r.k ? { ...x, c: x.c.map((c, j) => j === i ? v : c) } : x) })), del = r => this.setState(s => ({ rows: s.rows.filter(x => x.k !== r.k) })), add = c => this.setState(s => ({ rows: [{ k: 'n' + Date.now() + s.rows.length, c }, ...s.rows], pg: 1 }));
    const C = { green: ['var(--success-tint)', 'var(--success-tint-ink)'], red: ['var(--danger-tint)', 'var(--danger-tint-ink)'], amber: ['var(--tag-ext-bg)', 'var(--tag-ext-ink)'], gray: ['var(--surface-pressed)', 'var(--ink-label)'], blue: ['var(--brand-tint)', 'var(--brand-tint-ink)'] }, AL = ["left", "left", "left", "left", "right", "left", "left"];
    const op = (t, d, red) => ({ t, c: red ? 'var(--danger-text)' : 'var(--brand-text)', go: () => d.title ? this.ask('op' + t, d) : d() }), link = (t, h) => ({ t, h: h + '.html' }), RS = ['违反使用规则', '多人举报', '本人申请', '误操作，恢复', '其他'];
    const ops = r => r.c[6].t === '发布中' ? [op('更新方式', { title: '更新方式', val: r.c[3], opts: ['建议更新', '必须更新', '不提醒'], toast: '已改为：%s', fn: v => put(r, 3, v) }), op('下架', { title: '下架 ' + r.c[0] + '？', ok: '下架', danger: true, toast: '已下架', fn: () => put(r, 6, { t: '已下架', c: 'gray' }) }, true)] : [];
    const sets = {}; [0].forEach(k => { sets['f' + k] = S['f' + k] || ''; sets['onF' + k] = e => this.setState({ ['f' + k]: e.target.value, pg: 1 }); });
    return { brand, x: () => {}, ...sets, q: S.q || '', onQ: e => this.setState({ q: e.target.value, pg: 1 }), cnt: hit.length, none: !hit.length,
      rows: hit.slice((pg - 1) * 8, pg * 8).map(r => ({ c: r.c.map((c, i) => { const o = typeof c === 'string' ? { t: c } : c, z = C[o.c]; return { t: o.t, i: o.i || '', al: AL[i], ch: !!z, tx: !z, bg: z ? z[0] : '', fg: z ? z[1] : '' }; }), ops: ops(r) })),
      pages: [{ t: '上一页', n: Math.max(1, pg - 1) }, ...Array.from({ length: pn }, (_, i) => ({ t: String(i + 1), n: i + 1 })), { t: '下一页', n: Math.min(pn, pg + 1) }].map(p => ({ t: p.t, a: /\d/.test(p.t) ? '第 ' + p.t + ' 页' : p.t, bg: p.t === String(pg) ? brand : 'var(--surface-pressed)', c: p.t === String(pg) ? 'var(--ink-on-brand)' : 'var(--ink)', go: to(p.n) })), pub: () => this.ask('pub', { title: '发布新版本', input: true, ph: '版本号，比如 1.0.1', sel: ['苹果', '安卓'], need: '请填写版本号', ok: '发布', toast: '已发布', fn: (v, s) => add([v, s, '待填写', '建议更新', '0%', '2026-12-28', { t: '发布中', c: 'green' }]) }) };
  }
}

Page.mount(Component);
