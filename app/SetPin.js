// 设置支付密码：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { n: p.start === 'new' ? 1 : 0, c: '' }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)', lock = S.n === 0 && PayPin.now().pin === 'locked', bad = '支付密码已锁定，大约 ' + PayPin.now().min + ' 分钟后再试，也可以去「支付安全」找回';
    const add = t => { if (t === ' ' || (S.n === 0 && PayPin.now().pin === 'locked')) return this.forceUpdate(); const c = t === '⌫' ? S.c.slice(0, -1) : (S.c + t).slice(0, 6); if (c.length < 6) return this.setState({ c, e: '' }); if (S.n === 0) { if (c === '000000') { const p = PayPin.wrong(); return this.setState({ c: '', e: '支付密码不对，还能再试 ' + p.left + ' 次' }); } PayPin.good(); return this.setState({ n: 1, c: '', e: '' }); } if (S.n === 1) return /^(\d)\1{5}$/.test(c) || '0123456789 9876543210'.includes(c) ? this.setState({ c: '', e: '太简单了，不要用连续或重复的数字' }) : this.setState({ n: 2, a: c, c: '', e: '' }); return c === S.a ? (PayPin.put('ok'), this.setState({ d: true, c: '' })) : this.setState({ n: 1, a: '', c: '', e: '两次不一样，请重新设置' }); };
const keys = [...'123456789 0⌫'].map(t => ({ t: t === '⌫' ? '删除' : t, a: t === ' ' ? '空' : t, bg: t === ' ' ? 'transparent' : t === '⌫' ? 'var(--key-gray)' : 'var(--surface-card)', go: () => add(t) }));
return { brand, keys, err: lock ? bad : S.e, done: S.d, t: ['输入现在的支付密码', '设置新的支付密码', '再输入一次'][S.n], s: ['确认是你本人', '6 位数字，不要用生日', '确认没有输错'][S.n], dots: [0, 1, 2, 3, 4, 5].map(i => i < S.c.length ? '●' : '') };
  }
}

Page.mount(Component);
