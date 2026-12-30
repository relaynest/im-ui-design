// 群组管理：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ROWS = [{"k": "0", "c": [{"t": "相亲相爱一家人", "i": "../assets/avatars/mountain.svg"}, "爸爸", "12", "86", {"t": "正常", "c": "green"}, "2026-03-13"]}, {"k": "1", "c": [{"t": "周末徒步群", "i": "../assets/avatars/sail.svg"}, "周建", "36", "412", {"t": "正常", "c": "green"}, "2026-04-21"]}, {"k": "2", "c": [{"t": "项目组", "i": "../assets/avatars/moon.svg"}, "陈立", "9", "153", {"t": "正常", "c": "green"}, "2026-05-10"]}, {"k": "3", "c": [{"t": "兼职日结群 3", "i": "../assets/avatars/persimmon.svg"}, "福利官小美", "487", "2,960", {"t": "已封群", "c": "red"}, "2026-12-25"]}, {"k": "4", "c": [{"t": "Kajang 羽毛球", "i": "../assets/avatars/tea.svg"}, "Tan Wei Ming", "64", "238", {"t": "正常", "c": "green"}, "2026-06-02"]}, {"k": "5", "c": [{"t": "花友会", "i": "../assets/avatars/orchid.svg"}, "苏念", "118", "305", {"t": "全员禁言", "c": "amber"}, "2026-07-14"]}, {"k": "6", "c": [{"t": "三楼邻居", "i": "../assets/avatars/bamboo.svg"}, "张叔叔", "23", "41", {"t": "正常", "c": "green"}, "2026-08-08"]}, {"k": "7", "c": [{"t": "老街茶友", "i": "../assets/avatars/mountain.svg"}, "老街茶叶", "206", "530", {"t": "正常", "c": "green"}, "2026-09-06"]}, {"k": "8", "c": [{"t": "PJ 妈妈群", "i": "../assets/avatars/lotus.svg"}, "Nurul Aina", "92", "377", {"t": "正常", "c": "green"}, "2026-12-27"]}, {"k": "9", "c": [{"t": "读书会", "i": "../assets/avatars/cat.svg"}, "林晓雨", "31", "66", {"t": "正常", "c": "green"}, "2026-10-01"]}];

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
    const C = { green: ['var(--success-tint)', 'var(--success-tint-ink)'], red: ['var(--danger-tint)', 'var(--danger-tint-ink)'], amber: ['var(--tag-ext-bg)', 'var(--tag-ext-ink)'], gray: ['var(--surface-pressed)', 'var(--ink-label)'], blue: ['var(--brand-tint)', 'var(--brand-tint-ink)'] }, AL = ["left", "left", "right", "right", "left", "left"];
    const op = (t, d, red) => ({ t, c: red ? 'var(--danger-text)' : 'var(--brand-text)', go: () => d.title ? this.ask('op' + t, d) : d() }), link = (t, h) => ({ t, h: h + '.html' }), RS = ['违反使用规则', '多人举报', '本人申请', '误操作，恢复', '其他'];
    const ops = r => [link('详情', 'AdmGroup'), r.c[4].t === '正常' ? op('禁言', { title: '让「' + r.c[0].t + '」全员禁言？', sel: RS, ok: '全员禁言', toast: '已全员禁言', fn: () => put(r, 4, { t: '全员禁言', c: 'amber' }) }) : op('恢复', { title: '恢复「' + r.c[0].t + '」？', sel: ['误操作，恢复', '群主申诉通过', '其他'], ok: '恢复', toast: '已恢复', fn: () => put(r, 4, { t: '正常', c: 'green' }) }), r.c[4].t !== '已封群' && op('封群', { title: '封掉「' + r.c[0].t + '」？', text: '群里的人都不能再发消息，群会从列表消失', sel: RS, ok: '封群', danger: true, toast: '已封群', fn: () => put(r, 4, { t: '已封群', c: 'red' }) }, true)].filter(Boolean);
    const sets = {}; [0].forEach(k => { sets['f' + k] = S['f' + k] || ''; sets['onF' + k] = e => this.setState({ ['f' + k]: e.target.value, pg: 1 }); });
    return { brand, x: () => {}, ...sets, q: S.q || '', onQ: e => this.setState({ q: e.target.value, pg: 1 }), cnt: hit.length, none: !hit.length,
      rows: hit.slice((pg - 1) * 8, pg * 8).map(r => ({ c: r.c.map((c, i) => { const o = typeof c === 'string' ? { t: c } : c, z = C[o.c]; return { t: o.t, i: o.i || '', al: AL[i], ch: !!z, tx: !z, bg: z ? z[0] : '', fg: z ? z[1] : '' }; }), ops: ops(r) })),
      pages: [{ t: '上一页', n: Math.max(1, pg - 1) }, ...Array.from({ length: pn }, (_, i) => ({ t: String(i + 1), n: i + 1 })), { t: '下一页', n: Math.min(pn, pg + 1) }].map(p => ({ t: p.t, a: /\d/.test(p.t) ? '第 ' + p.t + ' 页' : p.t, bg: p.t === String(pg) ? brand : 'var(--surface-pressed)', c: p.t === String(pg) ? 'var(--ink-on-brand)' : 'var(--ink)', go: to(p.n) })) };
  }
}

Page.mount(Component);
