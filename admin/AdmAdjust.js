// 人工调账：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ROWS = [{"k": "0", "c": ["12-28 09:40", {"t": "林晓雨", "i": "../assets/avatars/cat.svg"}, {"t": "加钱", "c": "green"}, "20.00", "红包故障赔付", "许静", {"t": "已生效", "c": "green"}]}, {"k": "1", "c": ["12-28 09:12", {"t": "何建军", "i": "../assets/avatars/tea.svg"}, {"t": "减钱", "c": "red"}, "260.00", "同一笔充值存了两次", "许静", {"t": "已生效", "c": "green"}]}, {"k": "2", "c": ["12-26 16:20", {"t": "李文博", "i": "../assets/avatars/mountain.svg"}, {"t": "加钱", "c": "green"}, "50.00", "活动奖励", "许静", {"t": "已生效", "c": "green"}]}, {"k": "3", "c": ["12-22 11:03", {"t": "苏念", "i": "../assets/avatars/orchid.svg"}, {"t": "加钱", "c": "green"}, "500.00", "活动奖励", "许静", {"t": "已生效", "c": "green"}]}];

const ACTS = {};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { rows: ROWS, who: '', dir: '加钱', amt: '', why: '重复入账', memo: '', e: '' }; }
  
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const T = c => typeof c === 'string' ? c : c.t, F = [[2, S.f0 || ''],[6, S.f1 || '']], q = (S.q || '').trim();
    const hit = S.rows.filter(r => (!q || r.c.some(c => T(c).includes(q))) && F.every(([i, v]) => !v || T(r.c[i]).includes(v)));
    const pn = Math.max(1, Math.ceil(hit.length / 8)), pg = Math.min(S.pg || 1, pn), to = n => () => this.setState({ pg: n });
    const put = (r, i, v) => this.setState(s => ({ rows: s.rows.map(x => x.k === r.k ? { ...x, c: x.c.map((c, j) => j === i ? v : c) } : x) })), del = r => this.setState(s => ({ rows: s.rows.filter(x => x.k !== r.k) })), add = c => this.setState(s => ({ rows: [{ k: 'n' + Date.now() + s.rows.length, c }, ...s.rows], pg: 1 }));
    const C = { green: ['var(--success-tint)', 'var(--success-tint-ink)'], red: ['var(--danger-tint)', 'var(--danger-tint-ink)'], amber: ['var(--tag-ext-bg)', 'var(--tag-ext-ink)'], gray: ['var(--surface-pressed)', 'var(--ink-label)'], blue: ['var(--brand-tint)', 'var(--brand-tint-ink)'] }, AL = ["left", "left", "left", "right", "left", "left", "left"];
    const op = (t, d, red) => ({ t, c: red ? 'var(--danger-text)' : 'var(--brand-text)', go: () => d.title ? this.ask('op' + t, d) : d() }), link = (t, h) => ({ t, h: h + '.html' }), RS = ['违反使用规则', '多人举报', '本人申请', '误操作，恢复', '其他'];
    const ops = () => [link('看流水', 'AdmTrade')];
    const sets = {}; [0,1].forEach(k => { sets['f' + k] = S['f' + k] || ''; sets['onF' + k] = e => this.setState({ ['f' + k]: e.target.value, pg: 1 }); });
    return { brand, x: () => {}, ...sets, q: S.q || '', onQ: e => this.setState({ q: e.target.value, pg: 1 }), cnt: hit.length, none: !hit.length,
      rows: hit.slice((pg - 1) * 8, pg * 8).map(r => ({ c: r.c.map((c, i) => { const o = typeof c === 'string' ? { t: c } : c, z = C[o.c]; return { t: o.t, i: o.i || '', al: AL[i], ch: !!z, tx: !z, bg: z ? z[0] : '', fg: z ? z[1] : '' }; }), ops: ops(r) })),
      pages: [{ t: '上一页', n: Math.max(1, pg - 1) }, ...Array.from({ length: pn }, (_, i) => ({ t: String(i + 1), n: i + 1 })), { t: '下一页', n: Math.min(pn, pg + 1) }].map(p => ({ t: p.t, a: /\d/.test(p.t) ? '第 ' + p.t + ' 页' : p.t, bg: p.t === String(pg) ? brand : 'var(--surface-pressed)', c: p.t === String(pg) ? 'var(--ink-on-brand)' : 'var(--ink)', go: to(p.n) })), ...Object.fromEntries(['who', 'dir', 'amt', 'why', 'memo'].flatMap(k => [[k, S[k]], ['on_' + k, e => this.setState({ [k]: e.target.value, e: '' })]])), e: S.e, sub: () => {
      const n = parseFloat(S.amt), e = !S.who.trim() ? '请填写用户账号' : !/^\d+(\.\d{1,2})?$/.test(S.amt.trim()) || !(n > 0) ? '请填写正确的金额，最多两位小数' : S.memo.trim().length < 5 ? '请写清楚说明，至少 5 个字' : '';
      if (e) return this.setState({ e });
      this.ask('sub', { title: '确认这次调账？', text: '给「' + S.who + '」' + S.dir + ' ' + n.toFixed(2) + ' 元，原因：' + S.why, ok: '确认调账', danger: S.dir === '减钱', toast: '已生效，并通知用户', fn: () => { add(['刚刚', S.who, { t: S.dir, c: S.dir === '加钱' ? 'green' : 'red' }, n.toFixed(2), S.why + '：' + S.memo, '陈立', { t: '已生效', c: 'green' }]); this.setState({ who: '', amt: '', memo: '' }); } });
    } };
  }
}

Page.mount(Component);
