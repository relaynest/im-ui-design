// 敏感词：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ROWS = [{"k": "0", "c": ["刷单返利", {"t": "诈骗", "c": "red"}, "拦截", "86", "12-26 小何", {"t": "启用中", "c": "green"}]}, {"k": "1", "c": ["保证金先转", {"t": "诈骗", "c": "red"}, "提醒收信人", "41", "12-22 小何", {"t": "启用中", "c": "green"}]}, {"k": "2", "c": ["验证码发给我", {"t": "诈骗", "c": "red"}, "提醒收信人", "29", "12-18 小何", {"t": "启用中", "c": "green"}]}, {"k": "3", "c": ["代开发票", {"t": "广告", "c": "amber"}, "转人工审核", "17", "12-10 小何", {"t": "启用中", "c": "green"}]}, {"k": "4", "c": ["加群领福利", {"t": "广告", "c": "amber"}, "转人工审核", "12", "12-02 小何", {"t": "启用中", "c": "green"}]}];

const ACTS = {"a0": {"toast": "请选一个表格文件，每行一个词"}};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { rows: ROWS, t: '兼职刷单返利，在家就能做' }; }
  
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const T = c => typeof c === 'string' ? c : c.t, F = [[1, S.f0 || '']], q = (S.q || '').trim();
    const hit = S.rows.filter(r => (!q || r.c.some(c => T(c).includes(q))) && F.every(([i, v]) => !v || T(r.c[i]).includes(v)));
    const pn = Math.max(1, Math.ceil(hit.length / 8)), pg = Math.min(S.pg || 1, pn), to = n => () => this.setState({ pg: n });
    const put = (r, i, v) => this.setState(s => ({ rows: s.rows.map(x => x.k === r.k ? { ...x, c: x.c.map((c, j) => j === i ? v : c) } : x) })), del = r => this.setState(s => ({ rows: s.rows.filter(x => x.k !== r.k) })), add = c => this.setState(s => ({ rows: [{ k: 'n' + Date.now() + s.rows.length, c }, ...s.rows], pg: 1 }));
    const C = { green: ['var(--success-tint)', 'var(--success-tint-ink)'], red: ['var(--danger-tint)', 'var(--danger-tint-ink)'], amber: ['var(--tag-ext-bg)', 'var(--tag-ext-ink)'], gray: ['var(--surface-pressed)', 'var(--ink-label)'], blue: ['var(--brand-tint)', 'var(--brand-tint-ink)'] }, AL = ["left", "left", "left", "right", "left", "left"];
    const op = (t, d, red) => ({ t, c: red ? 'var(--danger-text)' : 'var(--brand-text)', go: () => d.title ? this.ask('op' + t, d) : d() }), link = (t, h) => ({ t, h: h + '.html' }), RS = ['违反使用规则', '多人举报', '本人申请', '误操作，恢复', '其他'];
    const ops = r => [op('修改', { title: '命中「' + r.c[0] + '」后', val: r.c[2], opts: ['拦截', '提醒收信人', '转人工审核'], toast: '已改为：%s', fn: v => put(r, 2, v) }), op(r.c[5].t === '启用中' ? '停用' : '启用', () => { put(r, 5, r.c[5].t === '启用中' ? { t: '已停用', c: 'gray' } : { t: '启用中', c: 'green' }); this.say(r.c[5].t === '启用中' ? '已停用' : '已启用'); }), op('删除', { title: '删除「' + r.c[0] + '」？', ok: '删除', danger: true, toast: '已删除', fn: () => del(r) }, true)];
    const sets = {}; [0].forEach(k => { sets['f' + k] = S['f' + k] || ''; sets['onF' + k] = e => this.setState({ ['f' + k]: e.target.value, pg: 1 }); });
    return { brand, x: () => {}, ...sets, q: S.q || '', onQ: e => this.setState({ q: e.target.value, pg: 1 }), cnt: hit.length, none: !hit.length,
      rows: hit.slice((pg - 1) * 8, pg * 8).map(r => ({ c: r.c.map((c, i) => { const o = typeof c === 'string' ? { t: c } : c, z = C[o.c]; return { t: o.t, i: o.i || '', al: AL[i], ch: !!z, tx: !z, bg: z ? z[0] : '', fg: z ? z[1] : '' }; }), ops: ops(r) })),
      pages: [{ t: '上一页', n: Math.max(1, pg - 1) }, ...Array.from({ length: pn }, (_, i) => ({ t: String(i + 1), n: i + 1 })), { t: '下一页', n: Math.min(pn, pg + 1) }].map(p => ({ t: p.t, a: /\d/.test(p.t) ? '第 ' + p.t + ' 页' : p.t, bg: p.t === String(pg) ? brand : 'var(--surface-pressed)', c: p.t === String(pg) ? 'var(--ink-on-brand)' : 'var(--ink)', go: to(p.n) })), t: S.t, onT: e => this.setState({ t: e.target.value }), ...(() => { const h = S.rows.find(r => r.c[5].t === '启用中' && S.t.includes(r.c[0])); return { res: h ? '命中「' + h.c[0] + '」，' + h.c[2] : '没有命中，正常发送', rb: h ? 'var(--danger-tint)' : 'var(--success-tint)', rc: h ? 'var(--danger-tint-ink)' : 'var(--success-tint-ink)' }; })(),
      addW: () => this.ask('addW', { title: '添加词语', input: true, ph: '要拦的词', sel: ['诈骗', '广告', '其他'], need: '请填写词语', ok: '添加', toast: '已添加，默认转人工审核', fn: (v, s) => add([v, { t: s, c: s === '诈骗' ? 'red' : s === '广告' ? 'amber' : 'gray' }, '转人工审核', '0', '刚刚 ' + Adm.who, { t: '启用中', c: 'green' }]) }) };
  }
}

Page.mount(Component);
