// 风控规则：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ROWS = [{"k": "0", "c": ["短时间收到很多同样金额", "1 小时内，5 笔以上", "冻结零钱，转人工", "7", {"t": "启用中", "c": "green"}]}, {"k": "1", "c": ["新账号大额转出", "注册 7 天内，单笔满 2,000 元", "拦下来，提醒用户", "12", {"t": "启用中", "c": "green"}]}, {"k": "2", "c": ["换设备后马上提现", "换设备 24 小时内", "要刷脸", "31", {"t": "启用中", "c": "green"}]}, {"k": "3", "c": ["被多人举报", "24 小时内 3 人以上", "付款前弹出提醒", "9", {"t": "启用中", "c": "green"}]}, {"k": "4", "c": ["同一设备注册很多账号", "同一设备 3 个以上", "停用邀请码，转人工", "4", {"t": "启用中", "c": "green"}]}, {"k": "5", "c": ["深夜大额转账", "0:00 到 5:00，单笔满 5,000 元", "要刷脸", "2", {"t": "已停用", "c": "gray"}]}];

const ACTS = {};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { rows: ROWS }; }
  
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const T = c => typeof c === 'string' ? c : c.t, F = [[4, S.f0 || '']], q = (S.q || '').trim();
    const hit = S.rows.filter(r => (!q || r.c.some(c => T(c).includes(q))) && F.every(([i, v]) => !v || T(r.c[i]).includes(v)));
    const pn = Math.max(1, Math.ceil(hit.length / 8)), pg = Math.min(S.pg || 1, pn), to = n => () => this.setState({ pg: n });
    const put = (r, i, v) => this.setState(s => ({ rows: s.rows.map(x => x.k === r.k ? { ...x, c: x.c.map((c, j) => j === i ? v : c) } : x) })), del = r => this.setState(s => ({ rows: s.rows.filter(x => x.k !== r.k) })), add = c => this.setState(s => ({ rows: [{ k: 'n' + Date.now() + s.rows.length, c }, ...s.rows], pg: 1 }));
    const C = { green: ['var(--success-tint)', 'var(--success-tint-ink)'], red: ['var(--danger-tint)', 'var(--danger-tint-ink)'], amber: ['var(--tag-ext-bg)', 'var(--tag-ext-ink)'], gray: ['var(--surface-pressed)', 'var(--ink-label)'], blue: ['var(--brand-tint)', 'var(--brand-tint-ink)'] }, AL = ["left", "left", "left", "right", "left"];
    const op = (t, d, red) => ({ t, c: red ? 'var(--danger-text)' : 'var(--brand-text)', go: () => d.title ? this.ask('op' + t, d) : d() }), link = (t, h) => ({ t, h: h + '.html' }), RS = ['违反使用规则', '多人举报', '本人申请', '误操作，恢复', '其他'];
    const ops = r => [op('修改条件', { title: r.c[0], val: r.c[1], input: true, need: '请填写条件', ok: '保存', toast: '已保存，立即生效', fn: v => put(r, 1, v) }), op('修改处理', { title: '触发后怎么处理', val: r.c[2], opts: ['冻结零钱，转人工', '拦下来，提醒用户', '要刷脸', '付款前弹出提醒', '停用邀请码，转人工'], toast: '已改为：%s', fn: v => put(r, 2, v) }), op(r.c[4].t === '启用中' ? '停用' : '启用', { title: (r.c[4].t === '启用中' ? '停用' : '启用') + '这条规则？', text: r.c[0], ok: r.c[4].t === '启用中' ? '停用' : '启用', danger: r.c[4].t === '启用中', toast: '已更新', fn: () => put(r, 4, r.c[4].t === '启用中' ? { t: '已停用', c: 'gray' } : { t: '启用中', c: 'green' }) })];
    const sets = {}; [0].forEach(k => { sets['f' + k] = S['f' + k] || ''; sets['onF' + k] = e => this.setState({ ['f' + k]: e.target.value, pg: 1 }); });
    return { brand, x: () => {}, ...sets, q: S.q || '', onQ: e => this.setState({ q: e.target.value, pg: 1 }), cnt: hit.length, none: !hit.length,
      rows: hit.slice((pg - 1) * 8, pg * 8).map(r => ({ c: r.c.map((c, i) => { const o = typeof c === 'string' ? { t: c } : c, z = C[o.c]; return { t: o.t, i: o.i || '', al: AL[i], ch: !!z, tx: !z, bg: z ? z[0] : '', fg: z ? z[1] : '' }; }), ops: ops(r) })),
      pages: [{ t: '上一页', n: Math.max(1, pg - 1) }, ...Array.from({ length: pn }, (_, i) => ({ t: String(i + 1), n: i + 1 })), { t: '下一页', n: Math.min(pn, pg + 1) }].map(p => ({ t: p.t, a: /\d/.test(p.t) ? '第 ' + p.t + ' 页' : p.t, bg: p.t === String(pg) ? brand : 'var(--surface-pressed)', c: p.t === String(pg) ? 'var(--ink-on-brand)' : 'var(--ink)', go: to(p.n) })) };
  }
}

Page.mount(Component);
