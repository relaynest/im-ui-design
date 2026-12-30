// 充值：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { a: '500' }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const add = t => { let a = S.a; if (t === '⌫') a = a.slice(0, -1); else if (t === '.') a = a.includes('.') ? a : (a || '0') + '.'; else if (!/\.\d\d$/.test(a) && a.length < 8) a = a === '0' ? t : a + t; this.setState({ a }); };
    const v = parseFloat(S.a) || 0, fm = x => x.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const keys = [...'123456789.0⌫'].map(t => ({ t: t === '⌫' ? '删除' : t, a: t === ' ' ? '空' : t, bg: t === ' ' ? 'transparent' : t === '⌫' ? 'var(--key-gray)' : 'var(--surface-card)', go: () => add(t) }));
return { brand, keys, okv: v > 0 && v <= 50000, nov: !(v > 0 && v <= 50000), bad: () => this.say(v ? '单笔充值最多 50,000 元' : '请输入金额'), a: S.a || '0', quick: ['100', '300', '500', '1000'].map(t => ({ t, go: () => this.setState({ a: t }) })) };
  }
}

Page.mount(Component);
