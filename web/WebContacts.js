// 通讯录：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const PP = [['A', '安然', '../assets/avatars/persimmon.svg', '大学同学', 'anran_ar', '手机号'], ['C', '陈立', '../assets/avatars/moon.svg', '同事', 'chenli_01', '项目组'], ['L', '老周', '../assets/avatars/sail.svg', '徒步', 'laozhou99', '周末徒步群'], ['L', '林晓雨', '../assets/avatars/cat.svg', '同事、徒步', 'xiaoyu_lin', '周末徒步群'], ['M', '妈妈', '../assets/avatars/lotus.svg', '家人', 'guilan60', '扫一扫'], ['S', '苏念', '../assets/avatars/orchid.svg', '朋友', 'sunian_s', '名片']].map(([k, n, i, s, a, f]) => ({ k, n, i, s, a, f }));
const ACTS = {"a0": {"title": "添加朋友", "input": true, "ph": "账号或手机号", "need": "请输入账号或手机号", "ok": "发送申请", "toast": "申请已发送"}};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { v: '林晓雨', q: '', r: [] }; }
  
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const v = S.v, q = S.q.trim(), L = PP.filter(p => !q || p.n.includes(q) || p.k === q.toUpperCase()), ks = [...new Set(L.map(p => p.k))], left = 2 - (S.r.length);
    return { brand, q: S.q, onQ: e => this.setState({ q: e.target.value }), none: !L.length, p: PP.find(p => p.n === v) || PP[3], isP: v !== 'new' && v !== 'grp', isN: v === 'new', isG: v === 'grp',
      tops: [['新的朋友', 'new', left], ['群聊', 'grp', 2]].map(([t, k, n]) => ({ t, n, bg: v === k ? 'var(--brand-tint)' : 'transparent', nb: k === 'new' && n ? 'var(--danger)' : 'var(--surface-pressed)', nc: k === 'new' && n ? '#FFFFFF' : '#57544D', go: () => this.setState({ v: k }) })),
      gs: ks.map(k => ({ k, l: L.filter(p => p.k === k).map(p => ({ ...p, bg: v === p.n ? 'var(--brand-tint)' : 'transparent', go: () => this.setState({ v: p.n }) })) })),
      rq: [['安然', '../assets/avatars/persimmon.svg', '我是安然，大学同学'], ['小杰', '../assets/avatars/dog.svg', '表哥，我换号了']].map(([n, i, s]) => { const ok = S.r.includes(n); return { n, i, s, b: ok ? '已添加' : '同意', bg: ok ? 'var(--surface-pressed)' : brand, fg: ok ? 'var(--ink-label)' : 'var(--ink-on-brand)', go: () => !ok && this.setState({ r: S.r.concat(n) }) }; }) };
  }
}

Page.mount(Component);
