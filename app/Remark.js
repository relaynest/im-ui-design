// 备注和标签：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { a: ['同事', '徒步'] }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    return { brand, tags: ['家人', '同事', '徒步', '同学', '邻居'].map(t => { const on = S.a.includes(t); return { t, on, bg: on ? brand : 'var(--surface-card)', c: on ? 'var(--ink-on-brand)' : 'var(--ink)', go: () => this.setState({ a: on ? S.a.filter(x => x !== t) : S.a.concat(t) }) }; }) };
  }
}

Page.mount(Component);
