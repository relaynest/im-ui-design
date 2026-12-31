// 实名审核：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); const me = Page.store.get('real', {}).st === 'wait' ? [{ k: 9, u: 'ningyuan_88', n: '宁远', i: '../assets/avatars/koi.svg', s: '居民身份证', a: '刚刚提交', f: '信息一致', doc: '居民身份证', no: '3＊＊＊＊＊＊＊＊＊＊＊＊＊＊＊＊5', dup: '没有' }] : []; // App 里刚提交的那一份
    this.state = { l: me.concat(Ky.open()), k: (Ky.open().find(r => String(r.k) === p.k) || {}).k || (me.length ? 9 : (Ky.open()[0] || {}).k), d: false, msg: '' }; }
  
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const L = S.l, cur = L.find(r => r.k === S.k) || L[0] || {};
    const end = (st, why) => { if (!Adm.can('user')) return this.ask('no', this.no_(Adm.deny)); if (cur.k !== 9) { Ky.end(cur.k, st); Adm.log(st === 'ok' ? '实名审核通过' : '实名审核不通过', cur.n, '账号 ' + cur.u + (why ? '，' + why : '')); } if (cur.k === 9) Page.store.set('real', { st, why }); done(); }; const done = () => { const i = L.findIndex(r => r.k === cur.k), l = L.filter(r => r.k !== cur.k); this.setState({ l, k: (l[Math.min(i, l.length - 1)] || {}).k, d: false, msg: '已处理：' + cur.n }); };
    const q = L.map(r => ({ ...r, sel: r.k === cur.k ? 'var(--brand-tint)' : 'transparent', fc: r.risk ? 'var(--danger-strong)' : 'var(--ink-muted)', go: () => this.setState({ k: r.k, msg: '' }) }));
    return { brand, x: () => {}, q, cur, done: () => end('ok'), deny: () => { const b = document.querySelector('[role=dialog]'), x = b.querySelector('textarea').value.trim(); end('no', b.querySelector('select').value + (x ? '。' + x : '')); }, empty: !L.length, has: L.length > 0, more: S.more || 0, msg: S.msg, dlg: S.d, open: () => this.setState({ d: true }), shut: () => this.setState({ d: false }) };
  }
}

Page.mount(Component);
