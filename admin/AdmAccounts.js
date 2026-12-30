// 收付款账户：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ROWS = [{"k": "0", "c": ["收款账户 A", "[银行名称]　[公司户名]", "尾号 0001", {"t": "收款", "c": "blue"}, "1,822,410.20", "1,822,410.20", {"t": "使用中", "c": "green"}]}, {"k": "1", "c": ["打款账户 B", "[银行名称]　[公司户名]", "尾号 0002", {"t": "打款", "c": "blue"}, "1,197,616.00", "1,197,616.00", {"t": "使用中", "c": "green"}]}, {"k": "2", "c": ["收款账户 C", "[银行名称]　[公司户名]", "尾号 0003", {"t": "收款", "c": "blue"}, "0.00", "0.00", {"t": "待复核", "c": "amber"}]}];

const ACTS = {};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { rows: ROWS, nm: '', bk: '', no: '', use: '收款', e: '' }; }
  
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const T = c => typeof c === 'string' ? c : c.t, F = [[3, S.f0 || ''],[6, S.f1 || '']], q = (S.q || '').trim();
    const hit = S.rows.filter(r => (!q || r.c.some(c => T(c).includes(q))) && F.every(([i, v]) => !v || T(r.c[i]).includes(v)));
    const pn = Math.max(1, Math.ceil(hit.length / 8)), pg = Math.min(S.pg || 1, pn), to = n => () => this.setState({ pg: n });
    const put = (r, i, v) => this.setState(s => ({ rows: s.rows.map(x => x.k === r.k ? { ...x, c: x.c.map((c, j) => j === i ? v : c) } : x) })), del = r => this.setState(s => ({ rows: s.rows.filter(x => x.k !== r.k) })), add = c => this.setState(s => ({ rows: [{ k: 'n' + Date.now() + s.rows.length, c }, ...s.rows], pg: 1 }));
    const C = { green: ['var(--success-tint)', 'var(--success-tint-ink)'], red: ['var(--danger-tint)', 'var(--danger-tint-ink)'], amber: ['var(--tag-ext-bg)', 'var(--tag-ext-ink)'], gray: ['var(--surface-pressed)', 'var(--ink-label)'], blue: ['var(--brand-tint)', 'var(--brand-tint-ink)'] }, AL = ["left", "left", "left", "left", "right", "right", "left"];
    const op = (t, d, red) => ({ t, c: red ? 'var(--danger-text)' : 'var(--brand-text)', go: () => d.title ? this.ask('op' + t, d) : d() }), link = (t, h) => ({ t, h: h + '.html' }), RS = ['违反使用规则', '多人举报', '本人申请', '误操作，恢复', '其他'];
    const ops = r => r.c[6].t === '待复核' ? (r.mine || String(r.k).startsWith('n') ? [op('等另一位复核', { title: '这是你添加的', text: '要由另一位财务主管复核后才能使用。', info: true })] : [op('同意', { title: '启用「' + r.c[0] + '」？', text: '启用后，用户充值会看到这个账户。请先打电话给公司负责人核对账号。', ok: '启用', toast: '已启用', fn: () => put(r, 6, { t: '使用中', c: 'green' }) }), op('驳回', { title: '驳回这个账户？', ok: '驳回', danger: true, toast: '已驳回', fn: () => del(r) }, true)]) : [op('录入余额', { title: '「' + r.c[0] + '」网银上的余额', text: '照银行显示的数字填，不要照账本填', input: true, num: true, ph: '金额（元）', ok: '保存', toast: '已保存，已记入操作日志', fn: v => put(r, 5, parseFloat(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })) }), r.c[6].t === '使用中' ? op('停用', { title: '停用「' + r.c[0] + '」？', text: '停用后，用户看不到这个账户。已经转来的钱仍要处理完。', sel: ['银行限额', '账户异常', '换新账户', '其他'], ok: '停用', danger: true, toast: '已停用', fn: () => put(r, 6, { t: '已停用', c: 'gray' }) }, true) : op('重新启用', { title: '重新启用？', text: '要另一位财务主管复核', ok: '提交', toast: '已提交复核', fn: () => put(r, 6, { t: '待复核', c: 'amber' }) })];
    const sets = {}; [0,1].forEach(k => { sets['f' + k] = S['f' + k] || ''; sets['onF' + k] = e => this.setState({ ['f' + k]: e.target.value, pg: 1 }); });
    return { brand, x: () => {}, ...sets, q: S.q || '', onQ: e => this.setState({ q: e.target.value, pg: 1 }), cnt: hit.length, none: !hit.length,
      rows: hit.slice((pg - 1) * 8, pg * 8).map(r => ({ c: r.c.map((c, i) => { const o = typeof c === 'string' ? { t: c } : c, z = C[o.c]; return { t: o.t, i: o.i || '', al: AL[i], ch: !!z, tx: !z, bg: z ? z[0] : '', fg: z ? z[1] : '' }; }), ops: ops(r) })),
      pages: [{ t: '上一页', n: Math.max(1, pg - 1) }, ...Array.from({ length: pn }, (_, i) => ({ t: String(i + 1), n: i + 1 })), { t: '下一页', n: Math.min(pn, pg + 1) }].map(p => ({ t: p.t, a: /\d/.test(p.t) ? '第 ' + p.t + ' 页' : p.t, bg: p.t === String(pg) ? brand : 'var(--surface-pressed)', c: p.t === String(pg) ? 'var(--ink-on-brand)' : 'var(--ink)', go: to(p.n) })), ...(() => { const w = S.rows.find(r => r.c[4] !== r.c[5]), n = x => Math.round(parseFloat(x.replace(/,/g, '')) * 100); return { bad: !!w, badN: w ? w.c[0] : '', badD: w ? (Math.abs(n(w.c[4]) - n(w.c[5])) / 100).toFixed(2) : '' }; })(), ...Object.fromEntries(['nm', 'bk', 'no', 'use'].flatMap(k => [[k, S[k]], ['on_' + k, e => this.setState({ [k]: e.target.value, e: '' })]])), e: S.e, sub: () => {
      const d = S.no.replace(/\s/g, ''), e = !S.nm.trim() ? '请填写账户名称' : !S.bk.trim() ? '请填写银行和户名' : !/^\d{8,24}$/.test(d) ? '账号应该是 8 到 24 位数字' : '';
      if (e) return this.setState({ e });
      add([S.nm.trim(), S.bk.trim(), '尾号 ' + d.slice(-4), { t: S.use, c: 'blue' }, '0.00', '0.00', { t: '待复核', c: 'amber' }]); this.setState({ nm: '', bk: '', no: '' }); this.say('已提交，等另一位财务主管复核');
    } };
  }
}

Page.mount(Component);
