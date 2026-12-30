// 操作日志：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ROWS = [{"k": "0", "c": ["12-28 10:31:52", "许静", "确认打款", "TX20261228084411903", "流水号尾号 7716，600.00 元", "10.2.0.19"]}, {"k": "1", "c": ["12-28 10:28:05", "许静", "确认充值", "CZ20261228095820116", "流水号尾号 4402，800.00 元", "10.2.0.19"]}, {"k": "2", "c": ["12-28 10:26:14", "陈立", "通过提现", "TX20261227174310226", "金额 800.00 元", "10.2.0.18"]}, {"k": "3", "c": ["12-28 10:08:51", "小何", "查看举报内容", "日结小助手", "举报单 4 条", "10.2.0.31"]}, {"k": "4", "c": ["12-28 09:55:07", "小何", "实名不通过", "赵＊", "照片看不清", "10.2.0.31"]}, {"k": "5", "c": ["12-28 09:30:16", "阿明", "生成邀请码", "B2026A 批次", "500 个，30 天有效", "10.2.0.22"]}, {"k": "6", "c": ["12-28 09:12:40", "系统管理员", "修改参数", "提现费率", "0.2% 改为 0.1%", "10.2.0.5"]}, {"k": "7", "c": ["12-28 08:52:03", "陈立", "登录后台", "", "动态码验证", "10.2.0.18"]}, {"k": "8", "c": ["12-27 22:46:12", "系统自动", "冻结零钱", "高手张", "多笔同额收款", "系统"]}, {"k": "9", "c": ["12-27 16:30:29", "小何", "封群", "兼职日结群 3", "多人举报诈骗", "10.2.0.31"]}, {"k": "10", "c": ["12-27 11:02:44", "系统管理员", "修改参数", "注册方式", "改为版本 1", "10.2.0.5"]}, {"k": "11", "c": ["12-26 15:10:08", "小何", "修改敏感词", "刷单返利", "提醒改为拦截", "10.2.0.31"]}, {"k": "12", "c": ["12-25 11:20:45", "小何", "封号", "福利官小美", "刷单诈骗", "10.2.0.31"]}];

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
    const C = { green: ['var(--success-tint)', 'var(--success-tint-ink)'], red: ['var(--danger-tint)', 'var(--danger-tint-ink)'], amber: ['var(--tag-ext-bg)', 'var(--tag-ext-ink)'], gray: ['var(--surface-pressed)', 'var(--ink-label)'], blue: ['var(--brand-tint)', 'var(--brand-tint-ink)'] }, AL = ["left", "left", "left", "left", "left", "left"];
    const op = (t, d, red) => ({ t, c: red ? 'var(--danger-text)' : 'var(--brand-text)', go: () => d.title ? this.ask('op' + t, d) : d() }), link = (t, h) => ({ t, h: h + '.html' }), RS = ['违反使用规则', '多人举报', '本人申请', '误操作，恢复', '其他'];
    const ops = r => [];
    const sets = {}; [0].forEach(k => { sets['f' + k] = S['f' + k] || ''; sets['onF' + k] = e => this.setState({ ['f' + k]: e.target.value, pg: 1 }); });
    return { brand, x: () => {}, ...sets, q: S.q || '', onQ: e => this.setState({ q: e.target.value, pg: 1 }), cnt: hit.length, none: !hit.length,
      rows: hit.slice((pg - 1) * 8, pg * 8).map(r => ({ c: r.c.map((c, i) => { const o = typeof c === 'string' ? { t: c } : c, z = C[o.c]; return { t: o.t, i: o.i || '', al: AL[i], ch: !!z, tx: !z, bg: z ? z[0] : '', fg: z ? z[1] : '' }; }), ops: ops(r) })),
      pages: [{ t: '上一页', n: Math.max(1, pg - 1) }, ...Array.from({ length: pn }, (_, i) => ({ t: String(i + 1), n: i + 1 })), { t: '下一页', n: Math.min(pn, pg + 1) }].map(p => ({ t: p.t, a: /\d/.test(p.t) ? '第 ' + p.t + ' 页' : p.t, bg: p.t === String(pg) ? brand : 'var(--surface-pressed)', c: p.t === String(pg) ? 'var(--ink-on-brand)' : 'var(--ink)', go: to(p.n) })) };
  }
}

Page.mount(Component);
