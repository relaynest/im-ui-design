// 冻结审批：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ROWS = [{"k": "0", "c": [{"t": "高手张", "i": "../assets/avatars/bamboo.svg"}, {"t": "解冻", "c": "blue"}, "12,480.00", "小何（客服）", "本人说是正常收款", "12-28 09:48", {"t": "待审批", "c": "amber"}]}, {"k": "1", "c": [{"t": "日结小助手", "i": "../assets/avatars/moon.svg"}, {"t": "冻结", "c": "red"}, "860.00", "小何（客服）", "4 人举报刷单", "12-28 10:09", {"t": "待审批", "c": "amber"}]}, {"k": "2", "c": [{"t": "李文博", "i": "../assets/avatars/mountain.svg"}, {"t": "解冻", "c": "blue"}, "2,000.00", "系统自动", "充值异常已核对", "12-28 08:20", {"t": "待审批", "c": "amber"}]}, {"k": "3", "c": [{"t": "福利官小美", "i": "../assets/avatars/persimmon.svg"}, {"t": "冻结", "c": "red"}, "3,110.00", "系统自动", "封号时一起冻结", "12-25 11:20", {"t": "已同意", "c": "green"}]}];

const ACTS = {};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { rows: ROWS }; }
  
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const T = c => typeof c === 'string' ? c : c.t, F = [[1, S.f0 || ''],[6, S.f1 || '']], q = (S.q || '').trim();
    const hit = S.rows.filter(r => (!q || r.c.some(c => T(c).includes(q))) && F.every(([i, v]) => !v || T(r.c[i]).includes(v)));
    const pn = Math.max(1, Math.ceil(hit.length / 8)), pg = Math.min(S.pg || 1, pn), to = n => () => this.setState({ pg: n });
    const put = (r, i, v) => this.setState(s => ({ rows: s.rows.map(x => x.k === r.k ? { ...x, c: x.c.map((c, j) => j === i ? v : c) } : x) })), del = r => this.setState(s => ({ rows: s.rows.filter(x => x.k !== r.k) })), add = c => this.setState(s => ({ rows: [{ k: 'n' + Date.now() + s.rows.length, c }, ...s.rows], pg: 1 }));
    const C = { green: ['var(--success-tint)', 'var(--success-tint-ink)'], red: ['var(--danger-tint)', 'var(--danger-tint-ink)'], amber: ['var(--tag-ext-bg)', 'var(--tag-ext-ink)'], gray: ['var(--surface-pressed)', 'var(--ink-label)'], blue: ['var(--brand-tint)', 'var(--brand-tint-ink)'] }, AL = ["left", "left", "right", "left", "left", "left", "left"];
    const op = (t, d, red) => ({ t, c: red ? 'var(--danger-text)' : 'var(--brand-text)', go: () => d.title ? this.ask('op' + t, d) : d() }), link = (t, h) => ({ t, h: h + '.html' }), RS = ['违反使用规则', '多人举报', '本人申请', '误操作，恢复', '其他'];
    const ops = r => r.c[6].t === '待审批' ? [op('同意', { title: '同意' + r.c[1].t + '「' + r.c[0].t + '」的零钱？', text: '零钱 ' + r.c[2] + ' 元。申请原因：' + r.c[4], ok: '同意' + r.c[1].t, danger: r.c[1].t === '冻结', toast: '已' + r.c[1].t + '，已通知用户', fn: () => put(r, 6, { t: '已同意', c: 'green' }) }), op('驳回', { title: '驳回这个申请？', input: true, ph: '写给申请人看的原因', need: '请写原因', ok: '驳回', toast: '已驳回', fn: () => put(r, 6, { t: '已驳回', c: 'gray' }) }, true), link('看用户', 'AdmUser')] : [link('看用户', 'AdmUser')];
    const sets = {}; [0,1].forEach(k => { sets['f' + k] = S['f' + k] || ''; sets['onF' + k] = e => this.setState({ ['f' + k]: e.target.value, pg: 1 }); });
    return { brand, x: () => {}, ...sets, q: S.q || '', onQ: e => this.setState({ q: e.target.value, pg: 1 }), cnt: hit.length, none: !hit.length,
      rows: hit.slice((pg - 1) * 8, pg * 8).map(r => ({ c: r.c.map((c, i) => { const o = typeof c === 'string' ? { t: c } : c, z = C[o.c]; return { t: o.t, i: o.i || '', al: AL[i], ch: !!z, tx: !z, bg: z ? z[0] : '', fg: z ? z[1] : '' }; }), ops: ops(r) })),
      pages: [{ t: '上一页', n: Math.max(1, pg - 1) }, ...Array.from({ length: pn }, (_, i) => ({ t: String(i + 1), n: i + 1 })), { t: '下一页', n: Math.min(pn, pg + 1) }].map(p => ({ t: p.t, a: /\d/.test(p.t) ? '第 ' + p.t + ' 页' : p.t, bg: p.t === String(pg) ? brand : 'var(--surface-pressed)', c: p.t === String(pg) ? 'var(--ink-on-brand)' : 'var(--ink)', go: to(p.n) })) };
  }
}

Page.mount(Component);
