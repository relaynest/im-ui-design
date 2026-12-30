// 面对面建群：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { c: '' }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const add = t => { if (t !== ' ') this.setState({ c: t === '⌫' ? S.c.slice(0, -1) : (S.c + t).slice(0, 4) }); };
const keys = [...'123456789 0⌫'].map(t => ({ t: t === '⌫' ? '删除' : t, a: t === ' ' ? '空' : t, bg: t === ' ' ? 'transparent' : t === '⌫' ? 'var(--key-gray)' : 'var(--surface-card)', go: () => add(t) }));
return { brand, keys, full: S.c.length === 4, d: [0, 1, 2, 3].map(i => S.c[i] || '') };
  }
}

Page.mount(Component);
