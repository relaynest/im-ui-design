// 实名审核：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const D = [
  { k: 1, n: 'Nurul Aina', i: '../assets/avatars/orchid.svg', s: 'MyKad', a: '等 1 小时 40 分', f: '信息一致', doc: '马来西亚身份证（MyKad）', no: '9＊＊＊＊＊-＊＊-＊＊＊8', dup: '没有' },
  { k: 2, n: '李文博', i: '../assets/avatars/mountain.svg', s: '居民身份证', a: '等 1 小时 12 分', f: '信息一致', doc: '居民身份证', no: '3＊＊＊＊＊＊＊＊＊＊＊＊＊＊＊＊5', dup: '没有' },
  { k: 3, n: '王芳', i: '../assets/avatars/persimmon.svg', s: '居民身份证', a: '等 58 分', f: '证件被用过', risk: 1, doc: '居民身份证', no: '4＊＊＊＊＊＊＊＊＊＊＊＊＊＊＊＊2', dup: '已绑定另 1 个账号' },
  { k: 4, n: 'Lim Jia Hui', i: '../assets/avatars/cat.svg', s: '护照', a: '等 45 分', f: '信息一致', doc: '护照', no: 'A＊＊＊＊＊＊1', dup: '没有' },
  { k: 5, n: '赵强', i: '../assets/avatars/dog.svg', s: '居民身份证', a: '等 32 分', f: '照片看不清', risk: 1, doc: '居民身份证', no: '1＊＊＊＊＊＊＊＊＊＊＊＊＊＊＊＊9', dup: '没有' },
  { k: 6, n: '孙丽', i: '../assets/avatars/tea.svg', s: '居民身份证', a: '等 20 分', f: '信息一致', doc: '居民身份证', no: '3＊＊＊＊＊＊＊＊＊＊＊＊＊＊＊＊7', dup: '没有' }
];
const ACTS = {};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); const me = Page.store.get('real', {}).st === 'wait' ? [{ k: 9, n: '宁远', i: '../assets/avatars/koi.svg', s: '居民身份证', a: '刚刚提交', f: '信息一致', doc: '居民身份证', no: '3＊＊＊＊＊＊＊＊＊＊＊＊＊＊＊＊5', dup: '没有' }] : []; // App 里刚提交的那一份
    this.state = { l: me.concat(D), k: me.length ? 9 : 1, d: false, msg: '' }; }
  
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const L = S.l, cur = L.find(r => r.k === S.k) || L[0] || {};
    const end = (st, why) => { if (cur.k === 9) Page.store.set('real', { st, why }); done(); }; const done = () => { const i = L.findIndex(r => r.k === cur.k), l = L.filter(r => r.k !== cur.k); this.setState({ l, k: (l[Math.min(i, l.length - 1)] || {}).k, d: false, msg: '已处理：' + cur.n }); };
    const q = L.map(r => ({ ...r, sel: r.k === cur.k ? 'var(--brand-tint)' : 'transparent', fc: r.risk ? 'var(--danger-strong)' : 'var(--ink-muted)', go: () => this.setState({ k: r.k, msg: '' }) }));
    return { brand, x: () => {}, q, cur, done: () => end('ok'), deny: () => { const b = document.querySelector('[role=dialog]'), x = b.querySelector('textarea').value.trim(); end('no', b.querySelector('select').value + (x ? '。' + x : '')); }, empty: !L.length, has: L.length > 0, more: S.more || 0, msg: S.msg, dlg: S.d, open: () => this.setState({ d: true }), shut: () => this.setState({ d: false }) };
  }
}

Page.mount(Component);
