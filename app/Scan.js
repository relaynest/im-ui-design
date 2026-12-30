// 扫一扫：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {"a0": {"toast": "没有在图片里找到二维码"}};
class Component extends Page {
  constructor(p) { super(p); this.state = {}; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    return { brand, tb: S.on ? '#FBFAF6' : '#57544D', tc: S.on ? 'var(--ink)' : 'var(--ink-on-brand)', tt: S.on ? '关灯' : '开灯', torch: () => this.setState({ on: !S.on }) };
  }
}

Page.mount(Component);
