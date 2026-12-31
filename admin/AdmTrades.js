// 交易流水：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ROWS = [{"k": "0", "c": ["CZ20261228103512044", "充值", {"t": "宁远", "i": "../assets/avatars/koi.svg"}, "收款账户 A", "500.00", {"t": "待确认", "c": "amber"}, "12-28 10:35"]}, {"k": "1", "c": ["TF20261228101530441", "转账", {"t": "Tan Wei Ming", "i": "../assets/avatars/tea.svg"}, "Nurul Aina", "150.00", {"t": "待收款", "c": "amber"}, "12-28 10:15"]}, {"k": "2", "c": ["HB20261228101002286", "红包", {"t": "爸爸", "i": "../assets/avatars/mountain.svg"}, "相亲相爱一家人", "168.00", {"t": "领取中", "c": "amber"}, "12-28 10:10"]}, {"k": "3", "c": ["TZ20261228094018205", "调账", {"t": "公司账户", "i": "../assets/illustrations/bridge-willow.svg"}, "林晓雨", "20.00", {"t": "已生效", "c": "green"}, "12-28 09:40"]}, {"k": "4", "c": ["TX20261227223804719", "提现", {"t": "高手张", "i": "../assets/avatars/bamboo.svg"}, "银行卡 8830", "9,800.00", {"t": "待审核", "c": "amber"}, "12-27 22:38"]}, {"k": "5", "c": ["TF20261227184012093", "转账", {"t": "宁远", "i": "../assets/avatars/koi.svg"}, "何建军", "260.00", {"t": "成功", "c": "green"}, "12-27 18:40"]}, {"k": "6", "c": ["CZ20261227091207558", "充值", {"t": "宁远", "i": "../assets/avatars/koi.svg"}, "收款账户 A", "1,000.00", {"t": "成功", "c": "green"}, "12-27 09:12"]}, {"k": "7", "c": ["HB20261226200511904", "红包", {"t": "宁远", "i": "../assets/avatars/koi.svg"}, "相亲相爱一家人", "66.00", {"t": "成功", "c": "green"}, "12-26 20:05"]}, {"k": "8", "c": ["CZ20261226141503318", "充值", {"t": "李文博", "i": "../assets/avatars/mountain.svg"}, "收款账户 A", "2,000.00", {"t": "异常", "c": "red"}, "12-26 14:15"]}, {"k": "9", "c": ["TF20261225132218637", "转账", {"t": "林晓雨", "i": "../assets/avatars/cat.svg"}, "宁远", "132.00", {"t": "成功", "c": "green"}, "12-25 13:22"]}, {"k": "10", "c": ["TX20261225094122075", "提现", {"t": "安然", "i": "../assets/avatars/persimmon.svg"}, "银行卡 7093", "600.00", {"t": "已退回", "c": "gray"}, "12-25 09:41"]}, {"k": "11", "c": ["CZ20261225080340112", "充值", {"t": "周建", "i": "../assets/avatars/sail.svg"}, "收款账户 A", "300.00", {"t": "已驳回", "c": "gray"}, "12-25 08:03"]}, {"k": "12", "c": ["TX20261224114752310", "提现", {"t": "宁远", "i": "../assets/avatars/koi.svg"}, "银行卡 6021", "500.00", {"t": "成功", "c": "green"}, "12-24 11:47"]}, {"k": "13", "c": ["HB20261224080811620", "红包", {"t": "陈立", "i": "../assets/avatars/moon.svg"}, "项目组", "90.00", {"t": "已退回", "c": "gray"}, "12-24 08:08"]}];

const ACTS = {"a0": {"power": "trade", "title": "导出表格？", "text": "最多导出 10,000 行，手机号只显示部分数字。导出会记入操作日志。", "ok": "导出", "toast": "正在导出，好了会在右上角提醒", "danger": false, "log": ["导出表格", "交易流水"]}};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { rows: ROWS, q: p.q || '' }; }
  
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const T = c => typeof c === 'string' ? c : c.t, F = [[1, S.f0 || ''],[5, S.f1 || '']], q = (S.q || '').trim();
    const hit = Todo.trades().concat(S.rows.map(Todo.sync)).filter(r => (!q || r.c.some(c => T(c).includes(q))) && F.every(([i, v]) => !v || T(r.c[i]).includes(v)));
    const pn = Math.max(1, Math.ceil(hit.length / 8)), pg = Math.min(S.pg || 1, pn), to = n => () => this.setState({ pg: n });
    const put = (r, i, v) => this.setState(s => ({ rows: s.rows.map(x => x.k === r.k ? { ...x, c: x.c.map((c, j) => j === i ? v : c) } : x) })), del = r => this.setState(s => ({ rows: s.rows.filter(x => x.k !== r.k) })), add = c => this.setState(s => ({ rows: [{ k: 'n' + Date.now() + s.rows.length, c }, ...s.rows], pg: 1 }));
    const C = { green: ['var(--success-tint)', 'var(--success-tint-ink)'], red: ['var(--danger-tint)', 'var(--danger-tint-ink)'], amber: ['var(--tag-ext-bg)', 'var(--tag-ext-ink)'], gray: ['var(--surface-pressed)', 'var(--ink-label)'], blue: ['var(--brand-tint)', 'var(--brand-tint-ink)'] }, AL = ["left", "left", "left", "left", "right", "left", "left"];
    const op = (t, d, red) => ({ t, c: red ? 'var(--danger-text)' : 'var(--brand-text)', go: () => d.title ? this.ask('op' + t, d) : d() }), link = (t, h) => ({ t, h: h + '.html' }), RS = ['违反使用规则', '多人举报', '本人申请', '误操作，恢复', '其他'];
    const ops = r => [r.u ? { t: '详情', h: 'AdmTopup.html?o=' + r.k } : link('详情', 'AdmTrade')];
    const sets = {}; [0,1].forEach(k => { sets['f' + k] = S['f' + k] || ''; sets['onF' + k] = e => this.setState({ ['f' + k]: e.target.value, pg: 1 }); });
    return { brand, x: () => {}, ...sets, q: S.q || '', onQ: e => this.setState({ q: e.target.value, pg: 1 }), cnt: hit.length, none: !hit.length,
      rows: hit.slice((pg - 1) * 8, pg * 8).map(r => ({ c: r.c.map((c, i) => { const o = typeof c === 'string' ? { t: c } : c, z = C[o.c]; return { t: o.t, i: o.i || '', al: AL[i], ch: !!z, tx: !z, bg: z ? z[0] : '', fg: z ? z[1] : '' }; }), ops: ops(r) })),
      pages: [{ t: '上一页', n: Math.max(1, pg - 1) }, ...Array.from({ length: pn }, (_, i) => ({ t: String(i + 1), n: i + 1 })), { t: '下一页', n: Math.min(pn, pg + 1) }].map(p => ({ t: p.t, a: /\d/.test(p.t) ? '第 ' + p.t + ' 页' : p.t, bg: p.t === String(pg) ? brand : 'var(--surface-pressed)', c: p.t === String(pg) ? 'var(--ink-on-brand)' : 'var(--ink)', go: to(p.n) })) };
  }
}

Page.mount(Component);
