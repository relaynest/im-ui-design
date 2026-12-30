// 输入验证码：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { c: '2806' }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const add = t => { if (t !== ' ') this.setState({ c: t === '⌫' ? S.c.slice(0, -1) : (S.c + t).slice(0, 6) }); };
const keys = [...'123456789 0⌫'].map(t => ({ t: t === '⌫' ? '删除' : t, a: t === ' ' ? '空' : t, bg: t === ' ' ? 'transparent' : t === '⌫' ? 'var(--key-gray)' : 'var(--surface-card)', go: () => add(t) }));
return { brand, keys, ok: S.c.length === 6, wait: S.c.length < 6, boxes: [0, 1, 2, 3, 4, 5].map(i => ({ t: S.c[i] || '', bd: i === S.c.length ? '2px solid ' + brand : '1px solid var(--border-input)' })) };
  }
}

Page.mount(Component);
