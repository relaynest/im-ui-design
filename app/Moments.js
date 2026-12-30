// 朋友动态：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { a: true }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const k = (x, n) => ({ n: String(n + (S[x] ? 1 : 0)), c: S[x] ? 'var(--danger-text)' : 'var(--ink-muted)', f: S[x] ? 'var(--danger)' : 'none', go: () => this.setState({ [x]: !S[x] }) });
    return { brand, a: k('a', 5), b: k('b', 12), c: k('c', 8) };
  }
}

Page.mount(Component);
