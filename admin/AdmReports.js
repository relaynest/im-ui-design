// 举报处理：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const D = [
  { k: 1, n: '高手张', i: '../assets/avatars/bamboo.svg', s: '诈骗', a: '6 人举报', f: '零钱已冻结', risk: 1, t0: '12-27 21:40', m0: '跟着我做，每天稳赚三百', t1: '12-27 21:52', m1: '先转 800 保证金，晚上连本带利还你', by: '李＊ 等 6 人', old: '近 7 天 6 次' },
  { k: 2, n: '日结小助手', i: '../assets/avatars/persimmon.svg', s: '诈骗', a: '4 人举报', f: '新注册 3 天', risk: 1, t0: '12-26 15:02', m0: '兼职日结，在家就能做', t1: '12-26 15:10', m1: '刷单返利，先垫付 200 元', by: '孙＊ 等 4 人', old: '近 7 天 4 次' },
  { k: 3, n: '客服中心 08', i: '../assets/avatars/tea.svg', s: '诈骗', a: '2 人举报', f: '冒充客服', risk: 1, t0: '12-27 10:20', m0: '您的账号异常，需要核实', t1: '12-27 10:21', m1: '请把短信验证码发给我', by: '王＊ 等 2 人', old: '第一次' },
  { k: 4, n: '老街茶叶', i: '../assets/avatars/mountain.svg', s: '广告', a: '3 人举报', f: '群聊', t0: '12-27 09:00', m0: '新茶到店', t1: '12-27 09:01', m1: '进群的都来看看，今天买一送一', by: '周＊ 等 3 人', old: '近 30 天 2 次' },
  { k: 5, n: '晚风', i: '../assets/avatars/moon.svg', s: '骚扰', a: '1 人举报', f: '聊天', t0: '12-26 23:12', m0: '怎么不回我', t1: '12-26 23:40', m1: '再不回我就天天给你打电话', by: '林＊＊', old: '第一次' }
];
const ACTS = {};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { l: D, k: 1, d: false, msg: '' }; }
  
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const L = S.l, cur = L.find(r => r.k === S.k) || L[0] || {};
    const done = e => { const b = e.target.closest('[role=dialog]'), why = b ? [b.querySelector('select').value, b.querySelector('textarea').value.trim()].filter(Boolean).join('，') : ''; Adm.log('处理举报', cur.n, e.target.textContent.trim().replace('确认', '') + (why ? '，' + why : '')); const i = L.findIndex(r => r.k === cur.k), l = L.filter(r => r.k !== cur.k); this.setState({ l, k: (l[Math.min(i, l.length - 1)] || {}).k, d: false, msg: '已处理：' + cur.n }); };
    const q = L.map(r => ({ ...r, sel: r.k === cur.k ? 'var(--brand-tint)' : 'transparent', fc: r.risk ? 'var(--danger-strong)' : 'var(--ink-muted)', go: () => this.setState({ k: r.k, msg: '' }) }));
    return { brand, x: () => {}, q, cur, done, empty: !L.length, has: L.length > 0, more: S.more || 0, msg: S.msg, dlg: S.d, open: () => this.setState({ d: true }), shut: () => this.setState({ d: false }) };
  }
}

Page.mount(Component);
